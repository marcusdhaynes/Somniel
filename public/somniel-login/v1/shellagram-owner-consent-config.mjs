// Reviewed live account callbacks. Other consuming apps must qualify
// their own adapter before becoming eligible. The checkbox is not a grant.
const approvalURL='https://shellagram.somniel.com/sso/owner-from-app/start';
const qualifiedApps=Object.freeze({
 'somniel-account':Object.freeze({callback:'https://marcusdhaynes.github.io/Somniel/somniel-login/account/',approvalURL,officialOwnerApprovalReady:true}),
 'somniel-account-live':Object.freeze({callback:'https://somniel.com/somniel-login/account/',approvalURL,officialOwnerApprovalReady:true})
});
export function qualifiedShellagramOwnerConsent(appId,callback){
 if(!Object.hasOwn(qualifiedApps,appId))return null;
 const c=qualifiedApps[appId];if(c.callback!==callback||c.officialOwnerApprovalReady!==true)return null;
 return Object.freeze({...c});
}
