import OutCall "http-outcalls/outcall";

actor {
  let aiApiUrl : Text = "https://api.fake-ai.com/v1/analyze";

  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func analyzeImage(imageBase64 : Text, prompt : Text) : async Text {
    let requestBody = "{ \"type\": \"image\", \"image\": \"" # imageBase64 # "\", \"prompt\": \"" # prompt # "\" }";
    await OutCall.httpPostRequest(aiApiUrl, [], requestBody, transform);
  };

  public shared ({ caller }) func analyzeText(userText : Text, prompt : Text) : async Text {
    let requestBody = "{ \"type\": \"text\", \"text\": \"" # userText # "\", \"prompt\": \"" # prompt # "\" }";
    await OutCall.httpPostRequest(aiApiUrl, [], requestBody, transform);
  };
};
