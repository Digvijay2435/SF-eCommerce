import { LightningElement } from 'lwc';

export default class RazorpayGateway extends LightningElement {
    scriptLoaded = false;
    clientId = '143816596143-16h9kqlct2m721e42b6hgl63hgeihrr7.apps.googleusercontent.com';
    isLoaded = false;

    renderedCallback() {
        if (!this.isLoaded) {
            // this.renderButton();
        }
        this.isLoaded = true;
    }

    handlePayment() {
        if (typeof window.Razorpay === 'undefined') {
            console.error('Razorpay SDK not loaded.');
            return;
        }

        const options = {
            key: 'rzp_test_qQbP62TxGmzXQS',
            amount: 50000,
            currency: 'INR',
            name: 'Your Company',
            description: 'Test Transaction',
            handler: (response) => {
                console.log('Payment Success:', response);
            }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
    }

    renderButton() {
        window.google.accounts.id.initialize({
            client_id: "143816596143-16h9kqlct2m721e42b6hgl63hgeihrr7.apps.googleusercontent.com",
            callback: (response) => this.handleCredentialResponse(response),
            use_fedcm_for_prompt: true
        });
        window.google.accounts.id.renderButton(
            this.template.querySelector(".buttonDiv"),
            { theme: "outline", size: "large",type: "icon" }  // customization attributes
        );
        window.google.accounts.id.prompt(); // also display the One Tap dialog
    }

    handleCredentialResponse(response) {
        console.log("Encoded JWT ID token: " + response.credential);
    }

}