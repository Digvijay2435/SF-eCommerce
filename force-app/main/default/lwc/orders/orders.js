import { LightningElement } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import emptyCart from '@salesforce/resourceUrl/emptyCart';
import getOrders from '@salesforce/apex/RazorpayGatewayController.getOrders';

export default class Orders extends NavigationMixin(LightningElement) {
    emptyCartImg = emptyCart;

    userDetails;
    orderData;

    displaySpinner = true;
    noOrders = false;

    connectedCallback() {
        this.getUserInfo();
    }


    getUserInfo() {
        const userInfo = sessionStorage.getItem('ecommerce-userinfo');

        if (!userInfo) {
            this.displaySpinner = false;
            return;
        }

        const user = JSON.parse(userInfo);
        this.userDetails = user;
        this.getAllOrders(this.userDetails.userId);
    }

    getAllOrders(userId) {
        getOrders({ userId: userId })
            .then(result => {
                console.log('Result : ', result);
                this.orderData = JSON.parse(result.responseBody)?.data;
                this.noOrders = (this.orderData.length == 0) ? true : false;
                this.displaySpinner = false;
            }).catch(error => {
                console.error(error);
                this.displaySpinner = false;
            });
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