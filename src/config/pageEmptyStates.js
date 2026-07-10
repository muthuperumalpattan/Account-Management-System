export const PAGE_EMPTY_STATES = {
    customers: {
        initial: {
            icon: 'mdi-account-group-outline',
            title: 'No customers yet',
            description: 'Add your first customer to start tracking balances, transactions, and ledger entries.',
            primaryActionLabel: 'Add Customer',
        },
        filtered: {
            icon: 'mdi-magnify',
            title: 'No matching customers',
            description: 'No customers match your current search. Try different keywords or clear the search.',
        },
    },
    suppliers: {
        initial: {
            icon: 'mdi-truck-outline',
            title: 'No suppliers yet',
            description: 'Add your first supplier to manage vendor accounts and payment history.',
            primaryActionLabel: 'Add Supplier',
        },
        filtered: {
            icon: 'mdi-magnify',
            title: 'No matching suppliers',
            description: 'No suppliers match your current search. Try different keywords or clear the search.',
        },
    },
    users: {
        initial: {
            icon: 'mdi-shield-account-outline',
            title: 'No users yet',
            description: 'Create user accounts to control who can access the AMS system.',
            primaryActionLabel: 'Add User',
        },
        filtered: {
            icon: 'mdi-magnify',
            title: 'No matching users',
            description: 'No users match your current search. Try different keywords or clear the search.',
        },
    },
    transactions: {
        initial: {
            icon: 'mdi-swap-horizontal',
            title: 'No transactions yet',
            description: 'Record your first transaction to track money received and paid across customers and suppliers.',
            primaryActionLabel: 'New Entry',
        },
        filtered: {
            icon: 'mdi-magnify',
            title: 'No matching transactions',
            description: 'No transactions match your current search. Try different keywords or clear the search.',
        },
    },
    payments: {
        initial: {
            icon: 'mdi-cash-multiple',
            title: 'No payments yet',
            description: 'Record a payment to settle customer or supplier balances and keep accounts up to date.',
            primaryActionLabel: 'Record Payment',
        },
        filtered: {
            icon: 'mdi-magnify',
            title: 'No matching payments',
            description: 'No payments match your current search. Try different keywords or clear the search.',
        },
    },
    ledger: {
        initial: {
            icon: 'mdi-book-open-variant',
            title: 'No ledger entries yet',
            description: 'Transactions and payments for this account will appear here once recorded.',
        },
        filtered: {
            icon: 'mdi-magnify',
            title: 'No matching entries',
            description: 'No ledger entries match your current search. Try different keywords or clear the search.',
        },
    },
};

export const getPageEmptyState = (page, variant = 'initial') => PAGE_EMPTY_STATES[page]?.[variant];
