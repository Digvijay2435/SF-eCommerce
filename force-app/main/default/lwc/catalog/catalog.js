import { LightningElement, wire } from 'lwc';
import { decodeJWT } from 'c/decodeJWT';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { NavigationMixin } from 'lightning/navigation';

//Custom Imports
import getAllProducts from '@salesforce/apex/ProductsController.getAllProducts';
import addProductsToCart from '@salesforce/apex/ProductsController.addProductsToCart';




export default class Catalog extends NavigationMixin(LightningElement) {
    products = [];
    tokenPayload = {};

    @wire(getAllProducts)
    results({ error, data }) {
        if (data) {
            const productdata = JSON.parse(data);
            this.products = productdata.data;

        } else if (error) {
            this.dispatchEvent(new ShowToastEvent({
                title: "Error !!",
                message: error.body.message,
                variant: "error"
            }));
        }
    }

    connectedCallback() {
        const JWTtoken = sessionStorage.getItem('jwtToken');
        if (JWTtoken) {
            this.tokenPayload = decodeJWT(JWTtoken);
        }

    }

    addToCart(event) {
        debugger;
        const productId = event.target.dataset.id;
        console.log('Event Target:' + productId);
        console.log('Token Payload:' + JSON.stringify(this.tokenPayload));
        const cartJson = {
            userId: this.tokenPayload?.payload.userId,
            productIds: [productId]
        };

        addProductsToCart({ cartJson: JSON.stringify(cartJson) })
            .then(result => {
                console.log('Cart Data:' + result);
            }).catch(error => {
                this.dispatchEvent(new ShowToastEvent({
                    title: "Error !!",
                    message: error.body.message,
                    variant: "error"
                }));
            });

    }

    handleLoginClick(event) {
        const clikedOnLogin = event.detail.clikedOnLogin;
        console.log('ClickedOnLogin: ' + clikedOnLogin);
        if (clikedOnLogin) {
            this[NavigationMixin.Navigate]({
                type: 'standard__component',
                attributes: {
                    componentName: "c__userLogin",
                }
            });
        }
    }
}