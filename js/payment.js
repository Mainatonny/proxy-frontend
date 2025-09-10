// Load payment methods from API
async function loadPaymentMethods() {
    try {
        const response = await fetch(`${CONFIG.API_BASE}/payments/methods`, {
            headers: {
                'Authorization': `Bearer ${state.token}`
            }
        });
        
        if (response.ok) {
            const methods = await response.json();
            state.paymentMethods = methods;
            
            // Update UI
            const container = document.getElementById('payment-methods-container');
            container.innerHTML = '';
            
            methods.forEach(method => {
                const option = document.createElement('div');
                option.className = 'payment-option';
                option.setAttribute('data-method', method.id);
                option.setAttribute('data-name', method.name);
                
                let iconClass = 'fas fa-credit-card';
                if (method.name.toLowerCase().includes('alipay')) {
                    iconClass = 'fab fa-alipay';
                } else if (method.name.toLowerCase().includes('wechat')) {
                    iconClass = 'fab fa-weixin';
                }
                
                option.innerHTML = `
                    <i class="${iconClass}"></i>
                    <div>${method.name}</div>
                `;
                
                option.addEventListener('click', () => {
                    document.querySelectorAll('.payment-option').forEach(o => {
                        o.classList.remove('active');
                    });
                    option.classList.add('active');
                });
                
                container.appendChild(option);
            });
            
            // Activate the first payment method by default
            if (methods.length > 0) {
                document.querySelector('.payment-option').classList.add('active');
            }
        } else {
            console.error('Failed to load payment methods');
        }
    } catch (error) {
        console.error('Error loading payment methods:', error);
    }
}

async function getRechargeURL(amount) {
    const response = await fetch(`${CONFIG.API_BASE}/payments/get-recharge-url`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${state.token}`
        },
        body: JSON.stringify({
            order_id: state.currentPayment.order.id,
            amount
        })
    });

    const data = await response.json();

    if (data.recharge_url) {
        // Redirect user or render QR code linking to this URL
        window.location.href = data.recharge_url;
        // OR: render QR linking to data.recharge_url
    } else {
        alert('Failed to get recharge URL: ' + data.error);
    }
}

const STATIC_ALIPAY_QR = "http://localhost:8000/images/alipay.jpg";

// Process payment
async function processPayment() {
    const amount = document.getElementById('amount').value;
    const methodElement = document.querySelector('.payment-option.active');
    
    if (!amount) return alert('Please enter an amount');
    if (!methodElement) return alert('Please select a payment method');

    const methodId = methodElement.getAttribute('data-method');
    const methodName = methodElement.getAttribute('data-name');

    try {
        const response = await fetch(`${CONFIG.API_BASE}/payments/create-order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({
                amount: parseFloat(amount),
                payment_method: parseInt(methodId),
                user_id: state.user.id
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            return alert(`Failed to create order: ${errorData.error}`);
        }

        const data = await response.json();

        // Store current payment info
        state.currentPayment = {
            order: data.order,
            amount,
            method: methodId,
            methodName,
            status: 'pending',
            payment_qr: data.payment_qr
        };

        // Show checkout modal
        showCheckoutModal();
    } catch (error) {
        console.error('Error creating order:', error);
        alert('Network error. Please try again.');
    }
}

// Show checkout modal
function showCheckoutModal() {
    const qrContainer = document.getElementById('checkout-qr');
    qrContainer.innerHTML = ''; // Clear previous content

    const { payment_qr, methodName } = state.currentPayment;

    if (payment_qr) {
        const ALIPAY_BASE_URL = "https://mock-alipay-service.onrender.com"; // mock-alipay server
        const redirectUrl = payment_qr.startsWith('http')
            ? payment_qr
            : `${ALIPAY_BASE_URL}${payment_qr}`;

        // Show manual link
        const link = document.createElement('a');
        link.href = redirectUrl;
        link.textContent = `Click here to pay via ${methodName}`;
        link.target = "_blank";
        link.style.display = 'block';
        link.style.marginTop = '20px';
        link.style.fontSize = '16px';
        link.style.color = '#007bff';
        qrContainer.appendChild(link);

        // Optional status text
        const statusText = document.getElementById('checkout-status-text');
        if (statusText) {
            statusText.textContent =
                methodName.toLowerCase().includes('alipay')
                    ? 'Click the link below to complete payment.'
                    : 'Click the link to pay.';
        }
    }

    document.getElementById('checkout-modal').style.display = 'flex';
}

// Simulate third party payment
async function simulateQRPayment() {
    try {
        const response = await fetch(`${CONFIG.API_BASE}/payments/simulate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({
                order_id: state.currentPayment.order.id,
                user_id: state.user.id
            })
        });

        const data = await response.json();

        if (data.success) {
            // Redirect to frontend “success” page
            window.location.href = data.redirect_url;
        } else {
            alert('Payment simulation failed: ' + data.error);
        }
    } catch (err) {
        console.error(err);
        alert('Network error during simulated payment');
    }
}

// Complete payment
async function completePayment() {
    try {
        // Process payment
        const response = await fetch(`${CONFIG.API_BASE}/payments/process`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({
                order_id: state.currentPayment.order.id,
                payment_details: {} // Add actual payment details if needed
            })
        });
        
        if (response.ok) {
            const data = await response.json();
            
            // Close modal
            document.getElementById('checkout-modal').style.display = 'none';
            
            // Show success message
            alert('Payment successful! Your account has been recharged.');
            
            // Reset form
            document.getElementById('amount').value = '';
            
            // If this was from QR code, reset QR scanner
            if (state.currentPayment.fromQR) {
                document.getElementById('qr-result').style.display = 'none';
                initQRScanner();
            }
        } else {
            const errorData = await response.json();
            alert(`Payment failed: ${errorData.error}`);
        }
    } catch (error) {
        console.error('Error completing payment:', error);
        alert('Network error. Please try again.');
    }
}