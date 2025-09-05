import { LightningElement,wire } from 'lwc';
import { CurrentPageReference } from 'lightning/navigation';

import { NavigationMixin } from 'lightning/navigation';

export default class ECommerceUserDetails extends NavigationMixin(LightningElement) {

    section;

    @wire(CurrentPageReference)
    getStateParameters(currentPageReference) {
        if (currentPageReference?.state?.section) {
            this.section = currentPageReference.state.section;
            if(!this.section){
                this.section = 'address'; 
            }
            console.log('Inside User Details Page : ', this.section)
        }
    }
    
    handleNavigation(event){
        const section = event.target.dataset.section;
        window.history.pushState({}, '', `?section=${section}`);
        window.dispatchEvent(new PopStateEvent('popstate'));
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

    get showAddress() {
        return this.section === 'address';
    }

    get showPersonalInfo() {
        return this.section === 'personal-info';
    }

    get showWhishlist() {
        return this.section === 'wishlist';
    }

}