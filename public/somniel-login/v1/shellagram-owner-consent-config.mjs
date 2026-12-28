// Reviewed registered source-app callbacks. This checkbox is not a messaging grant.
const qualifiedApps=Object.freeze({
  "somniel-account": {
    "callback": "https://marcusdhaynes.github.io/Somniel/somniel-login/account/",
    "approvalURL": "https://shellagram.somniel.com/sso/owner-from-app/start",
    "officialOwnerApprovalReady": true
  },
  "somniel-account-live": {
    "callback": "https://somniel.com/somniel-login/account/",
    "approvalURL": "https://shellagram.somniel.com/sso/owner-from-app/start",
    "officialOwnerApprovalReady": true
  },
  "somniel-account-www": {
    "callback": "https://www.somniel.com/somniel-login/account/",
    "approvalURL": "https://shellagram.somniel.com/sso/owner-from-app/start",
    "officialOwnerApprovalReady": true
  },
  "metabolic-pages": {
    "callback": "https://marcusdhaynes.github.io/MeTABolic/",
    "approvalURL": "https://shellagram.somniel.com/sso/owner-from-app/start",
    "officialOwnerApprovalReady": true
  },
  "proseu-pages": {
    "callback": "https://marcusdhaynes.github.io/ProSeU/",
    "approvalURL": "https://shellagram.somniel.com/sso/owner-from-app/start",
    "officialOwnerApprovalReady": true
  },
  "starborn-pages": {
    "callback": "https://marcusdhaynes.github.io/Starborn/",
    "approvalURL": "https://shellagram.somniel.com/sso/owner-from-app/start",
    "officialOwnerApprovalReady": true
  },
  "calliopen-pages": {
    "callback": "https://marcusdhaynes.github.io/Calliopen/",
    "approvalURL": "https://shellagram.somniel.com/sso/owner-from-app/start",
    "officialOwnerApprovalReady": true
  },
  "subversion-pages": {
    "callback": "https://marcusdhaynes.github.io/Subversion/",
    "approvalURL": "https://shellagram.somniel.com/sso/owner-from-app/start",
    "officialOwnerApprovalReady": true
  }
});
export function qualifiedShellagramOwnerConsent(appId,callback){
 if(!Object.hasOwn(qualifiedApps,appId))return null;
 const c=qualifiedApps[appId];if(c.callback!==callback||c.officialOwnerApprovalReady!==true)return null;
 return Object.freeze({...c});
}
