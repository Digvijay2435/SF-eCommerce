public class ProductsController {
    
    @AuraEnabled(cacheable=true)
    public static string getAllProducts(){
        try {
            Http http = new Http();
            HttpRequest request = createRequestBody('GET', '/product/');
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return response.getBody();
            }
            throw new AuraHandledException('Please contact your system admin !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse getProductById(String productId){
        try {
            Http http =new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('GET', '/product/'+ productId,null);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                System.debug('Response : ' + response.getBody());
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please contact your system admin !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse searchProduct(String name, Integer pageIndex, Integer pageSize){
        try {
            Http http =new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('GET', '/product/search?input='+ name +'&pageIndex='+ pageIndex +'&pageSize='+ pageSize,null);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200 || response.getStatusCode() == 404){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please contact your system admin !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse addProductsToCart(String requestBody){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('POST', '/cart', requestBody);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Unable to add products in cart !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse loadCartDetails(String userId){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('GET', '/cart/' + userId, null );
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please contact your system admin');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse removeProductFromCart(String userId, String productId){
        try {
            String additionalUrlString = '/cart?userId' + userId + '&productId' + productId;
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('DELETE', additionalUrlString, null);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please contact your system admin');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static CustomApiResponse getProductsByCategory(String categoryName, String size){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('GET', '/product/category?name=' + categoryName + '&limit='+ size, null);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please contact your system admin !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse getWishlist(String userId){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('GET', '/wishlist/' + userId, null);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please contact your system admin !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse removeProductFromWishlist(String userId, String productId){
        String additionalUrlString = '/wishlist/?userId='+ userId +'&productId=' + productId;
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('DELETE', additionalUrlString, null);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please contact your system admin !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    public static HttpRequest createRequestBody(String methodName, String additionalUrlString){
        HttpRequest request = new HttpRequest();
        request.setEndpoint('callout:e_commerce' + additionalUrlString);
        request.setMethod(methodName);
        return request;
    }
}