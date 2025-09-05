import { LightningElement, api } from 'lwc';
import eCommerce from '@salesforce/resourceUrl/eCommerce';
import { NavigationMixin } from 'lightning/navigation';

export default class ECommerceNavMenu extends NavigationMixin(LightningElement) {
    eCommerceLogo = eCommerce;
    searchValue;
    firstName;

    connectedCallback() {
        const userInfo = sessionStorage.getItem('ecommerce-userinfo');
        if (userInfo) {
            const user = JSON.parse(userInfo);
            this.firstName = (user?.username).toUpperCase();
        }
        this.searchValue = "";
    }

    toggleMenu(event) {
        const evt = event.currentTarget;
        evt.classList.toggle("open");
        const overlay = this.template.querySelector(".overlay");
        if (overlay.style.display === "none" || !overlay.style.display) {
            overlay.style.display = "block";
        } else {
            overlay.style.display = "none";
        }
    }

    searchHandler(event) {
        if (event.keyCode === 13) {
            const path = window.location.pathname;
            const pageName = path.substring(path.lastIndexOf('/') + 1);
            this.searchValue = event.target.value;

            console.log("Search Value: " + this.searchValue);

            if (this.searchValue && pageName !== "products") {
                this.navigateToProductSearch();
            } else {
                this.dispatchEvent(new CustomEvent("search", {
                    detail: {
                        input: this.searchValue
                    }
                }));
            }
        }
    }

    logout() {
        const path = window.location.pathname;
        sessionStorage.clear();
        const pagePath = path.substring(path.lastIndexOf('/'), path.length);
        console.log('Path : ' + path);
        console.log('pagePath : ' + pagePath);
        if(pagePath === "/"){
            window.location.reload();
            return;
        }
        
        this.navigateToHomePage();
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

    navigateToCartPage() {
        try {
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: '/cart'
                }
            });
        } catch (error) {
            console.error(error);
        }
    }

    navigateToLoginPage() {
        try {
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: '/login'
                }
            });
        } catch (error) {
            console.error(error);
        }
    }

    navigateToRegisterPage() {
        try {
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: '/SelfRegister'
                }
            });
        } catch (error) {
            console.error(error);
        }
    }

    navigateToAccountPage(event) {
        const section = event.currentTarget.dataset.section;
        console.log('Section Name : ',section);
        const path = window.location.pathname;
        const pageName = path.substring(path.lastIndexOf('/') + 1);
        console.log('Page Name : ',pageName);

        if(pageName === "account"){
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

    navigateToProductSearch() {
        try {
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: `/products?name=${this.searchValue}`
                }
            });
        } catch (error) {
            console.error(error);
        }
    }

    navigateToWishlist(){
        try {
            this[NavigationMixin.Navigate]({
                type: 'standard__webPage',
                attributes: {
                    url: '/wishlist'
                }
            });
        } catch (error) {
            console.error(error);
        }
    }

}