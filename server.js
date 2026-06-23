// server.js
const express = require('express');
const app = express();
const PORT = process.env.PORT || 5900;

/**
 * Clean US numbers (no 555 in the middle)
 */
const cleanAvailableNumbers = [
    '2012001122', '2012003344', '2123005566', '2123007788', 
    '3104009900', '3104001122', '4155003344', '4155005566',
    '6026007788', '7027009900', '3058001122', '2029003344'
];

let activeAllocations = {}; // { phoneNumber: smsCode }
let userBalance = 50.00;    // Starting balance

// List available numbers by area code
app.get('/api/available-numbers', (req, res) => {
    const areaCode = req.query.areaCode;
    if (!areaCode) {
        return res.json({ available: cleanAvailableNumbers });
    }
    const filtered = cleanAvailableNumbers.filter(num => num.startsWith(areaCode));
    res.json({ areaCode, count: filtered.length, numbers: filtered });
});

// Get a US number filtered by area code
app.get('/api/get-us', (req, res) => {
    const areaCode = req.query.areaCode;
    let pool = areaCode 
        ? cleanAvailableNumbers.filter(n => n.startsWith(areaCode))
        : cleanAvailableNumbers;

    if (pool.length === 0) {
        return res.status(404).json({ status: "error", message: "No numbers available for this area code" });
    }

    const selectedNumber = pool[Math.floor(Math.random() * pool.length)];
    userBalance -= 2.50; 
    activeAllocations[selectedNumber] = null; // SMS code pending

    // Simulate SMS arriving after 15 seconds
    setTimeout(() => {
        activeAllocations[selectedNumber] = Math.floor(100000 + Math.random() * 900000).toString();
    }, 15000);

    res.json({
        status: "success",
        number: selectedNumber,
        cost: "2.50",
        remainingBalance: userBalance.toFixed(2)
    });
});

// Get SMS code for a given US number
app.get('/api/get-sms', (req, res) => {
    const { number } = req.query;
    if (!number || !activeAllocations.hasOwnProperty(number)) {
        return res.status(400).json({ status: "error", message: "Invalid or expired number" });
    }
    const code = activeAllocations[number];
    if (!code) {
        return res.json({ status: "pending", message: "Waiting for SMS..." });
    }
    res.json({ status: "success", number, smsCode: code });
});

// View balance
app.get('/api/balance', (req, res) => {
    res.json({ balance: userBalance.toFixed(2), currency: "USD" });
});

app.listen(PORT, () => {
    console.log(`Server running on http://127.0.0.1:${PORT}`);
    console.log(`Available Area Codes: 201, 212, 310, 415, 602, 702, 305, 202`);
});
