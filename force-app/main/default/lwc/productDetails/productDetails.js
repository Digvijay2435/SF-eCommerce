import { LightningElement, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

import addressChangeModal from 'c/addressChange';
import RAZORPAY_API_KEY from '@salesforce/label/c.Razorpay_APIkey';
import RAZORPAY_CALLBACK_URL from '@salesforce/label/c.Razorpay_Callback_Url';
import eCommerce_logoUrl from '@salesforce/resourceUrl/eCommerce';

import getProductById from '@salesforce/apex/ProductsController.getProductById';
import createOrder from '@salesforce/apex/RazorpayGatewayController.createOrder';
import verifyPayment from '@salesforce/apex/RazorpayGatewayController.verifyPayment';
import logOrderInLocalSystem from '@salesforce/apex/RazorpayGatewayController.logOrderInLocalSystem';

export default class ProductDetails extends NavigationMixin(LightningElement) {

    @track product;
    productId;
    userDetails;
    address;

    razorpayApiKey = RAZORPAY_API_KEY;
    logoUrl = eCommerce_logoUrl;
    callback_url = RAZORPAY_CALLBACK_URL;

    connectedCallback() {
        const params = new URLSearchParams(window.location.search);
        this.productId = params.get("id");

        console.log('Search Input : ', this.productId);
        if (this.productId) {
            this.getProductDetails(this.productId);
        }

        const userInfo = sessionStorage.getItem('ecommerce-userinfo');
        if (!userInfo) {
            return;
        }
        this.userDetails = JSON.parse(userInfo);
    }

    getProductDetails(productId) {
        getProductById({ productId: productId })
            .then(result => {
                if (result.statusCode == 200) {
                    this.product = JSON.parse(result.responseBody).data;
                }
            })
            .catch(error => {
                console.error(error);
            });
    }

    addToCart(event) {
        this.displaySpinner = true;
        const productId = event.currentTarget.dataset.id;

        if (!productId) {
            return;
        }

        const body = JSON.stringify({
            userId: this.user.userId,
            productId: productId,
            quantity: 1
        });

        addProductsToCart({ requestBody: body })
            .then(result => {
                if (result.statusCode === 200) {
                    console.log('Cart Data : ', result.responseBody);
                    this.displaySpinner = false;
                }
            })
            .catch(error => {
                console.error(error);
                this.displaySpinner = false;
            });
    }

    onBuyNow() {
        addressChangeModal.open({
            userId: this.userDetails.userId,
            size: "small"
        }).then(result => {
            console.log("Result : " + JSON.stringify(result));
            this.address = result.selectedAddress;
            console.log('Address : ', JSON.stringify(this.address));
            this.onPlaceOrder();
        });
    }

    onPlaceOrder() {
        let orderId;

        if (typeof window.Razorpay === 'undefined') {
            console.error('Razorpay SDK not loaded.');
            return;
        }
        const orderPayload = {
            amount: Math.round(this.product.price),
            currency: 'USD'
        }

        createOrder({ requestBody: JSON.stringify(orderPayload) })
            .then(result => {
                const responseBody = JSON.parse(result.responseBody);
                console.log('Response : ' + JSON.stringify(responseBody));
                orderId = responseBody?.data.id;

                console.log(JSON.stringify(orderId));

                const options = this.getPaymentData(orderId);

                const rzp = new window.Razorpay(options);
                rzp.open();

            }).catch(error => {
                console.error(error);
            });
    }

    getPaymentData(orderId) {
        const options = {
            key: this.razorpayApiKey,
            amount: Math.round(this.product.price * 100),
            currency: "USD",
            name: "SF Corp",
            description: "Test Transaction",
            image: this.logoUrl,
            order_id: orderId,
            callback_url: this.callback_url,
            handler: (response) => this.onPaymentSuccess(response),
            prefill: {
                name: this.userDetails.name,
                email: this.userDetails.email,
                contact: "9981330699"
            },
            notes: {
                address: `${this.address.apartmentNumber}, ${this.address.area}, ${this.address.city}, ${this.address.state} ${this.address.zipCode}`
            },
            "theme": {
                "color": "#3399cc"
            }
        };
        return options;
    }

    onPaymentSuccess(response) {
        const paymentData = {
            payment_id: response.razorpay_payment_id,
            order_id: response.razorpay_order_id,
            signature: response.razorpay_signature
        }

        verifyPayment({ requestBody: JSON.stringify(paymentData) })
            .then(result => {
                console.log('Payment Success : ' + result.responseBody);
                this.generateOrder(paymentData.payment_id);
            }).catch(error => {
                console.error(error);
            });
    }

    generateOrder(payment_id) {

        const orderItems = [{
            productId: this.product._id,
            quantity: 1
        }];

        const orderData = {
            userId: this.userDetails.userId,
            items: orderItems,
            totalAmount: this.product.price,
            payment_id: payment_id,
            shippingAddress: this.address._id,
            paymentStatus: "Paid",
            deliveryDate: new Date(new Date().setDate(new Date().getDate() + 10)).toDateString(),
        }

        console.log('Order Data : ', JSON.stringify(orderData));
        logOrderInLocalSystem({ requestBody: JSON.stringify(orderData) })
            .then(result => {
                if (result.statusCode == 201) {
                    const response = JSON.parse(result.responseBody).data;
                    sessionStorage.setItem('order-data', JSON.stringify(response));
                    this.navigateToOrdersPage();
                }
            })
            .catch(error => {
                console.error(error);
            });
    }

    navigateToOrdersPage() {
        try {
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: "/orders"
                }
            });
        } catch (error) {
            console.error('Navigation Error : ', error);
        }
    }

}