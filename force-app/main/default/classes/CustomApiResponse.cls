public with sharing class CustomApiResponse {
    
    @AuraEnabled public Integer statusCode;
    @AuraEnabled public String responseBody;
    
    public CustomApiResponse(Integer statusCode , String responseBody)
    {
        this.statusCode = statusCode;
        this.responseBody = responseBody;
    }
}