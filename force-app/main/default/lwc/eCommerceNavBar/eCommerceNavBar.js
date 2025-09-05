import { LightningElement } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class eCommerceNavBar extends NavigationMixin(LightningElement) {

    toggleMenu(event) {
        const evt = event.currentTarget;
        evt.classList.toggle("open");
    }

    loginHandler() {
        this.dispatchEvent(
            new CustomEvent('login', {
                detail: {
                    clikedOnLogin: true
                }
            }));
    }

    onCartClick() {
        this[NavigationMixin.Navigate]({
            type: 'standard__component',
            attributes: {
                componentName: "c__cart",
            }
        });

    }



}