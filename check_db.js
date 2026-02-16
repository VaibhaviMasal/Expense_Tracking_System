const mongoose = require('mongoose');
const User = require('./models/User');
const Expense = require('./models/Expense');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/expense_tracker')
    .then(async () => {
        console.log('MongoDB Connected');

        console.log('\n--- USERS ---');
        const users = await User.find({});
        console.log(users);

        console.log('\n--- EXPENSES ---');
        const expenses = await Expense.find({});
        console.log(expenses);

        console.log('\n----------------');
        mongoose.connection.close();
    })
    .catch(err => console.log(err));
