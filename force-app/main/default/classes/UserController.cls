public class UserController {
    
    @AuraEnabled
    public static UserAPiResponse login(String userDetails){
        try {
            Http http = new Http();
            HttpRequest request = createRequestBody('POST', '/user/login');
            request.setHeader('Content-Type', 'application/json;charset=UTF-8');
            request.setBody(userDetails);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200 || response.getStatusCode() == 404) {
                return new UserApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please contact your admin !');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        } 
    }

    @AuraEnabled
    public static CustomApiResponse getUserDetailsById(String userId){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('GET', '/user/' + userId, null);
            // request.setHeader('Authorization', 'Bearer ' + authToken);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            } 
            throw new AuraHandledException('Please contact your admin !');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse updateUserDetails(String userId, String requestBody){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('PUT', '/user/' + userId, requestBody);
            // request.setHeader('Authorization', 'Bearer ' + authToken);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            } 
            throw new AuraHandledException('Please contact your admin !');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
    

    @AuraEnabled
    public static UserAPiResponse getUserPrimaryAddressDetails(String userId){
        try {
            Http http = new Http();
            HttpRequest request = createRequestBody('GET', '/address/primary/' + userId);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new UserAPiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please contact your admin !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static CustomApiResponse getAllAddress(String userId){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('GET', '/address/all/' + userId, null);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please contact your admin !');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse createAddress(String requestBody){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('POST', '/address', requestBody);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 201){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please contact your admin !');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse updateAddress(String addressId, String requestBody){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('PUT','/address/'+addressId, requestBody);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please contact your admin !');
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

    public class UserApiResponse {
        @AuraEnabled public Integer statusCode;
        @AuraEnabled public String responseBody;

        public UserApiResponse(Integer statusCode, String responseBody){
            this.statusCode = statusCode;
            this.responseBody = responseBody;
        }
    }

}