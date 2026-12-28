// Reviewed deployment registration. Empty until the confined authority and
// private official Telegram owner approval are independently qualified.
// Do not enable based on browser, query, localStorage, or a checkbox value.
const qualifiedApps=Object.freeze({});
export function qualifiedShellagramOwnerConsent(appId,callback){
 if(!Object.hasOwn(qualifiedApps,appId))return null;
 const c=qualifiedApps[appId];if(c.callback!==callback||c.officialOwnerApprovalReady!==true)return null;
 return Object.freeze({...c});
}
