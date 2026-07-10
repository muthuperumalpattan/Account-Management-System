export const getEntityBalance = (entity) =>
    (Number(entity?.balance) || 0) + (Number(entity?.openingBalance) || 0);

export const isEntitySettled = (entity) => Math.abs(getEntityBalance(entity)) < 0.01;

export const buildLedgerEntries = ({ entity, transactions = [], payments = [], entityType }) => {
    const entries = [];

    entries.push({
        id: 'opening',
        entryType: 'opening',
        date: entity?.createdAt || new Date().toISOString(),
        createdAt: entity?.createdAt || new Date().toISOString(),
        title: 'Opening Balance',
        description: 'Account started',
        amount: Number(entity?.openingBalance) || 0,
        debit: 0,
        credit: 0,
        status: 'settled',
        balance: Number(entity?.openingBalance) || 0,
    });

    const merged = [
        ...transactions.map((item) => ({
            ...item,
            entryType: 'transaction',
            sortDate: new Date(item.date).getTime(),
        })),
        ...payments.map((item) => ({
            ...item,
            entryType: 'payment',
            sortDate: new Date(item.date).getTime(),
        })),
    ].sort((a, b) => a.sortDate - b.sortDate);

    let runningBalance = Number(entity?.openingBalance) || 0;

    merged.forEach((item) => {
        if (item.entryType === 'payment') {
            const amount = Number(item.amount) || 0;
            if (entityType === 'customer') {
                runningBalance -= amount;
            } else {
                runningBalance -= amount;
            }

            entries.push({
                id: `payment-${item.id}`,
                entryType: 'payment',
                date: item.date,
                createdAt: item.createdAt,
                title: 'Payment Received',
                description: `${item.paymentMode || 'Payment'} settlement`,
                amount,
                debit: 0,
                credit: amount,
                status: 'paid',
                balance: runningBalance,
                fileId: item.fileId,
            });
            return;
        }

        const amount = Number(item.amount) || 0;
        const isReceive = item.type === 'Receive';
        let debit = 0;
        let credit = 0;

        if (entityType === 'customer') {
            debit = isReceive ? 0 : amount;
            credit = isReceive ? amount : 0;
            runningBalance += isReceive ? amount : -amount;
        } else {
            debit = isReceive ? amount : 0;
            credit = isReceive ? 0 : amount;
            runningBalance += isReceive ? amount : -amount;
        }

        entries.push({
            id: `transaction-${item.id}`,
            entryType: 'transaction',
            date: item.date,
            createdAt: item.createdAt,
            title: item.type === 'Receive' ? 'Amount Received' : 'Amount Paid',
            description: item.notes || 'Transaction entry',
            amount,
            debit,
            credit,
            status: 'unpaid',
            balance: runningBalance,
            fileId: item.fileId,
            transactionType: item.type,
        });
    });

    return entries;
};
