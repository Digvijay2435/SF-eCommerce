import { LightningElement, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

import addressChangeModal from 'c/addressChange';
import emptyCart from '@salesforce/resourceUrl/emptyCart';
import RAZORPAY_API_KEY from '@salesforce/label/c.Razorpay_APIkey';
import RAZORPAY_CALLBACK_URL from '@salesforce/label/c.Razorpay_Callback_Url';
import eCommerce_logoUrl from '@salesforce/resourceUrl/eCommerce';

import removeProductFromCart from '@salesforce/apex/ProductsController.removeProductFromCart';
import loadCartDetails from '@salesforce/apex/ProductsController.loadCartDetails';
import createOrder from '@salesforce/apex/RazorpayGatewayController.createOrder';
import verifyPayment from '@salesforce/apex/RazorpayGatewayController.verifyPayment';
import logOrderInLocalSystem from '@salesforce/apex/RazorpayGatewayController.logOrderInLocalSystem';

export default class Cart extends NavigationMixin(LightningElement) {
    emptyCartImg = emptyCart;
    razorpayApiKey = RAZORPAY_API_KEY;
    logoUrl = eCommerce_logoUrl;
    callback_url = RAZORPAY_CALLBACK_URL;

    @track cartData = [];
    @track address = {};

    isLoading = true;
    isRendered = false;
    displayCart = false;
    displayEmptyCart = false;

    userDetails;
    disableQty;
    itemCount;
    totalPrice;
    discountedAmount;
    finalAmount;


    connectedCallback() {
        this.getUserInfo();
        this.getPrimaryAddressDetails();
    }

    getUserInfo() {
        const userInfo = sessionStorage.getItem('ecommerce-userinfo');
        if (userInfo) {
            const user = JSON.parse(userInfo);
            this.userDetails = user;
            this.getCartDetails(this.userDetails.userId);
        } else {
            this.displayCart = false;
            this.isLoading = false;
            this.displayEmptyCart = true;
        }
    }

    getPrimaryAddressDetails() {
        const primaryAddress = sessionStorage.getItem('ecommerce-primary-address');
        if (primaryAddress) {
            this.address = JSON.parse(primaryAddress);
        }
    }

    getCartDetails(userId) {
        loadCartDetails({ userId: userId }).then(result => {
            if (result.statusCode === 200) {
                const parsedResult = JSON.parse(result.responseBody)?.data;
                this.cartData = parsedResult?.items;
            }

            if (!this.cartData) {
                this.isLoading = false;
                return;

            }

            this.cartData = this.disableQtyDecrement(this.cartData);

            console.log('Cart data : ' + JSON.stringify(this.cartData));

            this.calculatePrices(this.cartData);

            this.isLoading = false;
            this.displayCart = true;
            this.displayEmptyCart = false;

        }).catch(error => {
            console.error(error);
            this.isLoading = false;
        });
    }

    calculatePrices(cartData) {
        this.itemCount = 0;
        this.totalPrice = 0;
        this.discountedAmount = 0;
        this.finalAmount = 0;
        cartData.forEach(item => {
            this.itemCount++;
            this.totalPrice += (item.productId.price * item.quantity);
        });
        this.totalPrice = Math.round((this.totalPrice) * 100) / 100;
        this.finalAmount = this.totalPrice - this.discountedAmount;
    }

    removeProduct(event) {
        const productId = event.target.dataset.id;
        console.log('Event Target:' + productId);

        if (this.cartData) {

            const productToDelete = this.cartData.find(item => item.productId._id === productId)._id;

            console.log("Products To be deleted : " + productToDelete);

            removeProductFromCart({ userId: this.userDetails.userId, productsToDelete: productToDelete })
                .then(result => {
                    if (result.statusCode == 200) {
                        this.cartData = JSON.parse(result.responseBody).data;
                        console.log("Cart data after deletion : " + JSON.stringify(this.cartData));
                    } else if (result.statusCode == 204) {
                        this.cartData = {};
                    }
                }).catch(error => {
                    console.error(error);
                });
        }
    }

    onChangeAddressClick() {
        addressChangeModal.open({
            userId: this.userDetails.userId,
            size: "small"
        }).then(result => {

            if(!result){
                return;
            }
            console.log("Result : " + JSON.stringify(result));
            this.address = result.selectedAddress;
        });
    }

    onPlaceOrder() {
        let orderId;

        if (typeof window.Razorpay === 'undefined') {
            console.error('Razorpay SDK not loaded.');
            return;
        }
        const orderPayload = {
            amount: Math.round(this.finalAmount),
            currency: 'USD'
        }

        createOrder({ requestBody: JSON.stringify(orderPayload) })
            .then(result => {
                if (result.statusCode === 200) {
                    const responseBody = JSON.parse(result.responseBody);
                    console.log('Response : ' + JSON.stringify(responseBody));
                    orderId = responseBody?.data.id;

                    console.log(JSON.stringify(orderId));
                }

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
            amount: Math.round(this.finalAmount * 100),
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

        const orderItems = this.cartData.map(item => {
            return {
                productId: item.productId._id,
                quantity: item.quantity
            };
        });

        const orderData = {
            userId: this.userDetails.userId,
            items: orderItems,
            totalAmount: this.finalAmount,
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


    handleIncrement(event) {
        const productId = event.target.dataset.id;
        this.cartData = this.cartData.map(item => {
            if (item.productId._id === productId) {
                return { ...item, quantity: item.quantity + 1, disabledDecrement: false };
            }
            return item;
        });
        this.calculatePrices(this.cartData);
    }

    handleDecrement(event) {
        const productId = event.target.dataset.id;
        this.cartData = this.cartData.map(item => {

            if (item.productId._id === productId && item.quantity > 1) {
                item = { ...item, quantity: item.quantity - 1, disabledDecrement: false };
            }

            if (item.productId._id === productId && item.quantity === 1) {
                return { ...item, disabledDecrement: true };
            }
            return item;
        });
        this.calculatePrices(this.cartData);
    }

    disableQtyDecrement(cartData) {
        return cartData.map(item => {
            if (item.quantity === 1) {
                return { ...item, disabledDecrement: true };
            }
            return item;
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

    navigateToHomePage() {
        try {
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: '/'
                }
            });
        } catch (error) {
            console.error(error);
        }
    }
}