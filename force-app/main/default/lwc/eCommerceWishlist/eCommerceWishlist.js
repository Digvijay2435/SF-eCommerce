import { LightningElement, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import emptyCart from '@salesforce/resourceUrl/emptyCart';
import getWishlist from '@salesforce/apex/ProductsController.getWishlist';
import addProductsToCart from '@salesforce/apex/ProductsController.addProductsToCart';
import removeProductFromWishlist from '@salesforce/apex/ProductsController.removeProductFromWishlist';

export default class ECommerceWishlist extends NavigationMixin(LightningElement) {

    user;
    @track wishlistData;
    displaySpinner = true;
    emptyCartImg = emptyCart;

    connectedCallback() {
        this.getUserInfo();
    }

    getUserInfo() {
        const userInfo = sessionStorage.getItem('ecommerce-userinfo');

        if (!userInfo) {
            this.displaySpinner = false;
            return;
        }

        this.user = JSON.parse(userInfo);
        this.getWishlistedProducts(this.user.userId);
    }

    getWishlistedProducts(userId) {
        getWishlist({ userId: userId })
            .then(result => {
                const response = JSON.parse(result.responseBody).data;
                this.wishlistData = response.products;
                this.displaySpinner = false;
            })
            .catch(error => {
                console.log(error);
                this.displaySpinner = false;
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

    removeProduct(event) {
        this.displaySpinner = true;
        const productId = event.currentTarget.dataset.id;

        if (!productId) {
            return;
        }

        removeProductFromWishlist({ userId: this.user.userId, productId: productId })
            .then(result => {
                const index = this.wishlistData.findIndex(item => item.id === productId);
                this.wishlistData.splice(index, 1);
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

    navigateToProductDetails(event) {
        const productId = event.currentTarget.dataset.id;
        try {
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: `/details?id=${productId}`
                }
            });
        } catch (error) {
            console.error(error);
        }
    }

    navigateToAccountPage(event) {
        const section = event.currentTarget.dataset.section;
        console.log('Section Name : ', section);
        const path = window.location.pathname;
        const pageName = path.substring(path.lastIndexOf('/') + 1);
        console.log('Page Name : ', pageName);

        if (pageName === "account") {
            window.history.replaceState({}, '', `?section=${section}`);
            window.dispatchEvent(new PopStateEvent('popstate'));
            return;
        }

        try {
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: `/account?section=${section}`
                }
            });
        } catch (error) {
            console.error(error);
        }
    }

}