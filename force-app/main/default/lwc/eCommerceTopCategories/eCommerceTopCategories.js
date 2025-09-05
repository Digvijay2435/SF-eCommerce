import { LightningElement, wire, api, track } from "lwc";
import { NavigationMixin } from 'lightning/navigation';
import getProductsByCategory from "@salesforce/apex/ProductsController.getProductsByCategory";

export default class ECommerceTopCategories extends NavigationMixin(LightningElement) {
    @api limit;
    @api categoryName;
    @api sectionLabel;
    @track products;
    sectionTitle;

    @wire(getProductsByCategory, { categoryName: '$categoryName', size: '$limit' })
    getProducts({ error, data }) {
        if (data) {
            if (data.statusCode === 200) {
                this.products = JSON.parse(data.responseBody).data;

                this.sectionTitle = `${this.sectionLabel} ${this.categoryName.toUpperCase()}S`;
            }

        }
        else if (error) {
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


    navigateToProductSearch() {
        try {
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: `/products?name=${this.categoryName}`
                }
            });
        } catch (error) {
            console.error(error);
        }
    }
}