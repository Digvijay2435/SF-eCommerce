import { LightningElement,wire } from 'lwc';
import CATEGROY_NAME from '@salesforce/label/c.CATEGROY_NAME';
import banners from '@salesforce/resourceUrl/banners';
import COMING_SOON_PLAYER from '@salesforce/resourceUrl/COMING_SOON_PLAYER';
import PREMIUM_CATEGORY_PLAYER from '@salesforce/resourceUrl/PREMIUM_CATEGORY_PLAYER';

export default class ECommerceHomePage extends LightningElement {
    
    slideshowInitialized = false;
    comingSoonPlayer = COMING_SOON_PLAYER;
    premiumCategoryPlayer = PREMIUM_CATEGORY_PLAYER;
    topCategory = CATEGROY_NAME;
    intervalId;
    index = 0;
    imageDiv;
    userId;
    firstName;

    advertisingBanners = [
        { index: 0, imageUrl: `${banners}/banners/shopping.jpg` },
        { index: 1, imageUrl: `${banners}/banners/christmas.jpg` },
        { index: 2, imageUrl: `${banners}/banners/sale.jpg` }
    ];

    renderedCallback() {
        
        if (!this.slideshowInitialized) {
            this.autoSlide();
        }
        this.slideshowInitialized = true;
    }

    autoSlide(){
        this.intervalId = setInterval(() => {
            this.slideShow();
        },3000);
    }
    
    slideShow(){
        this.imageDiv = this.template.querySelectorAll('.slides');
        let dots = this.template.querySelectorAll(".dot");
        if(this.index > this.imageDiv.length - 1){
            this.index = 0;
        }
        this.imageDiv.forEach( item => {
            item.style.display = "none";
        });

        dots.forEach(item => {
            item.classList.remove("dot-animation");
        });

        this.imageDiv[this.index].style.display = "block";
        dots[this.index].classList.add("dot-animation");
        this.index ++;
    }

    disconnectedCallback() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }
}