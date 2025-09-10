// Application state
const state = {
    user: null,
    token: null,
    role: 'user',
    accounts: [],
    orders: [],
    config: {
        routingStrategy: 'load-balancing',
        amountThreshold: 10000,
        failoverStrategy: 'auto-switch'
    },
    currentPayment: null,
    paymentMethods: [],
    ordersPagination: {
        currentPage: 1,
        totalPages: 1,
        limit: 10
    },
    qrScanner: null,
    scannedQRData: null
};