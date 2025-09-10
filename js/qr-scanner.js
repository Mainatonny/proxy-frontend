// Initialize QR scanner
function initQRScanner() {
    if (state.qrScanner) {
        state.qrScanner.clear();
    }
    
    const qrReader = document.getElementById('qr-reader');
    qrReader.innerHTML = '';
    
    state.qrScanner = new Html5Qrcode("qr-reader");
    
    state.qrScanner.start(
        { facingMode: "environment" },
        CONFIG.QR_SCANNER_CONFIG,
        (decodedText, decodedResult) => {
            // QR code scanned successfully
            document.getElementById('scanned-data').textContent = decodedText;
            document.getElementById('qr-result').style.display = 'block';
            state.scannedQRData = decodedText;
            
            // Stop scanning after successful scan
            state.qrScanner.stop();
        },
        (errorMessage) => {
            // Ignore errors for demo purposes
        }
    ).catch(err => {
        console.error('QR Scanner error:', err);
    });
}

// Process QR payment
async function processQRPayment() {
    if (!state.scannedQRData) {
        alert('No QR code data to process');
        return;
    }
    
    // For demo purposes, we'll assume the QR code contains payment data in JSON format
    try {
        const qrData = JSON.parse(state.scannedQRData);
        
        if (!qrData.amount || !qrData.method) {
            alert('Invalid QR code data. Please scan a valid payment QR code.');
            return;
        }
        
        // Create order
        const response = await fetch(`${CONFIG.API_BASE}/payments/create-order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({
                amount: parseFloat(qrData.amount),
                payment_method: qrData.method,
                user_id: state.user.id
            })
        });
        
        if (response.ok) {
            const data = await response.json();
            
            // Find payment method name
            const method = state.paymentMethods.find(m => m.id == qrData.method);
            const methodName = method ? method.name : 'Unknown';
            
            // Store current payment info
            state.currentPayment = {
                order: data.order,
                amount: qrData.amount,
                method: qrData.method,
                methodName: methodName,
                status: 'pending',
                fromQR: true
            };
            
            // Show checkout modal
            showCheckoutModal();
            
            // Hide QR result
            document.getElementById('qr-result').style.display = 'none';
            
            // Restart QR scanner
            initQRScanner();
        } else {
            const errorData = await response.json();
            alert(`Failed to create order: ${errorData.error}`);
        }
    } catch (error) {
        console.error('Error processing QR payment:', error);
        alert('Invalid QR code data. Please scan a valid payment QR code.');
    }
}