// Main module - I am using ngRoute for routing between pages
var atmApp = angular.module('atmApp', ['ngRoute']);


// Configuring the routes
atmApp.config(function($routeProvider) {
    $routeProvider

    .when('/home', {
        templateUrl: 'views/home.html',
        controller: 'HomeController'
    })

    .when('/deposit', {
        templateUrl: 'views/deposit.html',
        controller: 'DepositController'
    })

    .when('/withdraw', {
        templateUrl: 'views/withdraw.html',
        controller: 'WithdrawController'
    })

    .when('/balance', {
        templateUrl: 'views/balance.html',
        controller: 'BalanceController'
    })

    .when('/ministatement', {
        templateUrl: 'views/ministatement.html',
        controller: 'MiniStatementController'
    })

    .otherwise({
        redirectTo: '/home'
    });
});


// This is a service - it will store the account data
// I am using dependency injection to use this service in all controllers
atmApp.service('AccountService', function() {

    var accountData = {
        name: "Ravi Kumar",
        accountNumber: "SB-004782",
        balance: 5000,
        transactions: [
            { type: "Credit", amount: 5000, note: "Account opened", date: "10-Apr-2025" }
        ]
    };

    // function to get balance
    this.getBalance = function() {
        return accountData.balance;
    };

    // function to get account info
    this.getAccountInfo = function() {
        return accountData;
    };

    // function to deposit money
    this.deposit = function(amount) {
        accountData.balance = accountData.balance + amount;
        accountData.transactions.push({
            type: "Credit",
            amount: amount,
            note: "Cash Deposit",
            date: getTodayDate()
        });
        return true;
    };

    // function to withdraw money
    this.withdraw = function(amount) {
        if (amount > accountData.balance) {
            return false; // not enough balance
        }
        accountData.balance = accountData.balance - amount;
        accountData.transactions.push({
            type: "Debit",
            amount: amount,
            note: "Cash Withdrawal",
            date: getTodayDate()
        });
        return true;
    };

    // function to get last 5 transactions
    this.getTransactions = function() {
        // returning last 5 only
        var all = accountData.transactions;
        return all.slice(Math.max(all.length - 5, 0)).reverse();
    };

    // helper function to get today's date
    function getTodayDate() {
        var today = new Date();
        var dd = today.getDate();
        var mm = today.getMonth() + 1;
        var yyyy = today.getFullYear();
        if (dd < 10) dd = '0' + dd;
        if (mm < 10) mm = '0' + mm;
        return dd + '-' + getMonthName(mm) + '-' + yyyy;
    }

    function getMonthName(num) {
        var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        return months[num - 1];
    }

});


// Home Controller
atmApp.controller('HomeController', function($scope, AccountService) {
    // using AccountService - this is dependency injection
    var info = AccountService.getAccountInfo();
    $scope.accountName = info.name;
    $scope.accountNumber = info.accountNumber;
    $scope.message = "Please select an option from the menu above.";
});


// Deposit Controller
atmApp.controller('DepositController', function($scope, AccountService) {
    $scope.amount = '';
    $scope.successMsg = '';
    $scope.errorMsg = '';

    $scope.depositMoney = function() {
        $scope.successMsg = '';
        $scope.errorMsg = '';

        var amt = parseInt($scope.amount);

        if (!amt || amt <= 0) {
            $scope.errorMsg = "Please enter a valid amount.";
            return;
        }

        if (amt > 50000) {
            $scope.errorMsg = "Maximum deposit limit is Rs. 50,000 per transaction.";
            return;
        }

        AccountService.deposit(amt);
        $scope.successMsg = "Rs. " + amt + " deposited successfully! New Balance: Rs. " + AccountService.getBalance();
        $scope.amount = '';
    };

    $scope.clearFields = function() {
        $scope.amount = '';
        $scope.successMsg = '';
        $scope.errorMsg = '';
    };
});


// Withdraw Controller
atmApp.controller('WithdrawController', function($scope, AccountService) {
    $scope.amount = '';
    $scope.successMsg = '';
    $scope.errorMsg = '';

    // quick amount buttons - common ATM feature
    $scope.quickAmounts = [500, 1000, 2000, 5000];

    $scope.setAmount = function(val) {
        $scope.amount = val;
    };

    $scope.withdrawMoney = function() {
        $scope.successMsg = '';
        $scope.errorMsg = '';

        var amt = parseInt($scope.amount);

        if (!amt || amt <= 0) {
            $scope.errorMsg = "Please enter a valid amount.";
            return;
        }

        if (amt % 100 !== 0) {
            $scope.errorMsg = "Amount should be in multiples of 100.";
            return;
        }

        var result = AccountService.withdraw(amt);

        if (!result) {
            $scope.errorMsg = "Insufficient balance! Your balance is Rs. " + AccountService.getBalance();
        } else {
            $scope.successMsg = "Rs. " + amt + " withdrawn successfully! Remaining Balance: Rs. " + AccountService.getBalance();
            $scope.amount = '';
        }
    };
});


// Balance Controller
atmApp.controller('BalanceController', function($scope, AccountService) {
    $scope.showBalance = false;
    $scope.balance = 0;
    $scope.accountInfo = {};

    $scope.checkBalance = function() {
        $scope.balance = AccountService.getBalance();
        $scope.accountInfo = AccountService.getAccountInfo();
        $scope.showBalance = true;
    };
});


// Mini Statement Controller
atmApp.controller('MiniStatementController', function($scope, AccountService) {
    $scope.transactions = [];
    $scope.showStatement = false;

    $scope.getStatement = function() {
        $scope.transactions = AccountService.getTransactions();
        $scope.showStatement = true;
    };
});


// Custom Directive - I made this to show a highlighted info box
// This is my custom directive for the project
atmApp.directive('infoBox', function() {
    return {
        restrict: 'E',  // used as element
        scope: {
            title: '@',
            message: '@'
        },
        template: '<div class="info-box"><strong>{{title}}</strong><p>{{message}}</p></div>'
    };
});
