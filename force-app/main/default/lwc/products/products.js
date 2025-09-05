import { api, LightningElement } from 'lwc';
import searchProduct from '@salesforce/apex/ProductsController.searchProduct';

export default class Products extends LightningElement {

    @api searchInput;
    products;
    metadata;
    pagesArray;
    errorMessage;
    //scrollHandler;

    displaySpinner = false;
    isRendered = false;
    //loading = false;
    //allLoaded = false;
    pageIndex = 0;
    //lastScrollTop = 0;
    pageSize = 1;
    selectedPageIndex = 1;

    connectedCallback() {
        const params = new URLSearchParams(window.location.search);
        this.searchInput = params.get("name");
        console.log('Search Input : ', this.searchInput);
        if (this.searchInput) {
            this.search(this.searchInput, this.pageIndex, this.pageSize);
        }

        //this.scrollHandler = this.handleScroll.bind(this);
        //window.addEventListener('scroll', this.scrollHandler);
    }

    renderedCallback() {
        let firstPage = this.template.querySelector(`[data-id="1"]`);
        if (!this.isRendered && firstPage) {
            this.template.querySelector(`[data-id="1"]`).style.backgroundColor = "#0388fe";
            this.isRendered = true;
        }
    }

    async search(searchInput, index, size) {
        this.displaySpinner = true;
        try {
            this.displaySpinner = true;
            const result = await searchProduct({ name: searchInput, pageIndex: index, pageSize: size });
            console.log('result : ', result);
            const response = JSON.parse(result.responseBody);
            console.log('Response : ', response);
            if (result.statusCode === 404) {
                this.errorMessage = response.message;
                this.displaySpinner = false;
                this.products = null;
                this.metadata = null;
                this.pagesArray = null;
                return;
            }
            this.errorMessage = '';
            this.products = response.data;
            this.metadata = response.metadata;
            this.pagesArray = Array.from({ length: this.metadata.noOfPages }, (_, index) => index + 1);
            this.displaySpinner = false;
        } catch (error) {
            console.error(error);
            this.displaySpinner = false;
        }
        //this.loading = true;
        //this.products = [...this.products, ...response.data];
        //this.allLoaded = (index + 1 >= this.metadata.noOfPages) ? true : false;
        //this.loading = false;
    }


    onProductSearch(event) {
        this.searchInput = event.detail.input;
        this.pageIndex = 0;
        this.search(this.searchInput, this.pageIndex, this.pageSize);
        const params = new URLSearchParams(window.location.search);
        params.set('input', this.searchInput);
        window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
    }

    async onPageSelection(event) {

        this.selectedPageIndex = event.target.dataset.id;
        this.pageIndex = this.selectedPageIndex - 1;
        console.log('Index', this.pageIndex);

        try {
            const result = await searchProduct({ name: this.searchInput, pageIndex: this.pageIndex, pageSize: this.pageSize });
            const response = JSON.parse(result.responseBody);
            this.products = response.data;
            this.metadata = response.metadata;
            console.log("selectedPageIndex : ", this.selectedPageIndex);

            this.template.querySelectorAll(".pages").forEach(div => {
                div.style.backgroundColor = "#73bdff";
            });
            this.template.querySelector(`[data-id="${this.selectedPageIndex}"]`).style.backgroundColor = "#0388fe";
        }
        catch (error) {
            console.error(error);
        }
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

    //Commented the Lazy Loading logic

    // handleScroll(event) {

    //     if(this.loading || this.allLoaded){
    //         return;
    //     }

    //     const scrollTop = window.scrollY;
    //     const clientHeight = window.innerHeight; 
    //     const scrollHeight = document.documentElement.scrollHeight; 
    //     const threshold = 100;

    //     console.log('Scroll Top :', scrollTop);
    //     console.log('Last Scroll Top :', this.lastScrollTop);

    //     if(scrollTop > this.lastScrollTop){
    //         if (scrollTop + clientHeight >= scrollHeight - threshold) {
    //             console.log("Inside Scroll IF");
    //             this.search(this.searchInput, this.pageIndex + 1, this.pageSize);
    //         }
    //     }

    //     this.lastScrollTop = scrollTop; 

    // }


    // disconnectedCallback() {
    //     window.removeEventListener('scroll', this.scrollHandler);
    // }

}