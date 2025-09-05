import { api, LightningElement, wire,track } from "lwc";
import { NavigationMixin } from 'lightning/navigation';
import getProductsByCategory from "@salesforce/apex/ProductsController.getProductsByCategory";

export default class ECommerceTopCategories extends NavigationMixin(LightningElement) {

    @track products;
    @api categoryLabel;
    @api sectionLabel;
    categoryName;


    @wire(getProductsByCategory, {categoryName : '$categoryLabel', size : '4'})
    getProducts({ error, data }) {
        if (data) {
            if(data.statusCode === 200){
                this.products = JSON.parse(data.responseBody).data;
            }
            console.log('Top Selling Products : ', this.products);
            this.categoryName = `${this.sectionLabel} ${this.categoryLabel.toUpperCase()}`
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
                    url: `/products?name=${this.categoryLabel}`
                }
            });
        } catch (error) {
            console.error(error);
        }
    }
}