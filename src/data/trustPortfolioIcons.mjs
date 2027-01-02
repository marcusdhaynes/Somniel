// Original portfolio emblems, not official app asset replacements. Wishless CRT uses the existing Projects artwork (public/thumbnails/wishless-original-06673c18.webp, source SHA-256 06673c1872f52e43bce907728ccd2d4b18e7ce8055b48611862977c749af12e5) resized without cropping for its screen.
const specs = [
  [
    "Minternet",
    "minternet",
    "app",
    "#4e8de6",
    "Minimal web browser",
    "<path d='M32 11a21 21 0 1 0 0 42 21 21 0 1 0 0-42zm0 5a16 16 0 1 1 0 32 16 16 0 1 1 0-32z'/><path d='M20 41V23q0-2 2-2h3l7 10 7-10h3q2 0 2 2v18h-5V29l-7 10-7-10v12z'/>",
    "minternet"
  ],
  [
    "Somniel",
    "somniel",
    "app",
    "#d7ad67",
    "Somniel website and company portal",
    "<path d='M32 9l7 15 15 8-15 7-7 16-8-16-15-7 15-8zm0 14-4 6-7 3 7 3 4 7 3-7 7-3-7-3z'/><circle cx='32' cy='32' r='3'/>",
    ""
  ],
  [
    "Somniel Login",
    "somniel-login",
    "app",
    "#9684e0",
    "Shared sign-in module for Somniel applications",
    "<path d='M20 27v-6a12 12 0 0 1 24 0v6h2a3 3 0 0 1 3 3v18a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4V30a3 3 0 0 1 3-3zm5 0h14v-6a7 7 0 0 0-14 0zm7 7a4 4 0 0 0-2 7.5V46h4v-4.5A4 4 0 0 0 32 34z'/>",
    null
  ],
  [
    "Iris",
    "iris",
    "app",
    "#d475b9",
    "Communications and calls",
    "<path d='M17 12q4-2 7 2l5 8-5 6q4 9 12 12l6-5 8 5q4 3 2 7-2 5-8 5C23 48 12 33 12 20q0-6 5-8z'/><path d='M36 14q12 2 15 14l-5 1q-2-9-11-10zM35 23q6 1 7 7l-4 1q-1-3-4-4z'/>",
    "iris"
  ],
  [
    "Confluence",
    "confluence",
    "app",
    "#5dbac9",
    "Remote computing and screen collaboration",
    "<path d='M10 15h31q3 0 3 3v18q0 3-3 3H26v4h-6v-4H10q-3 0-3-3V18q0-3 3-3zm2 5v14h27V20z'/><path d='M46 27h8q3 0 3 3v17q0 3-3 3h-9v4h-6v-4H28v-6h24V32h-6z'/><path d='M18 24h11v-3l6 6-6 6v-3H18z'/>",
    "confluence"
  ],
  [
    "MeTABolic",
    "metabolic",
    "app",
    "#f28c55",
    "Fitness and metabolic tracking",
    "<path d='M32 51C18 42 9 32 13 22c4-10 15-10 19-2 4-8 15-8 19 2 4 10-5 20-19 29zM17 32v4h9l3-7 5 12 5-8h8v-4H37l-2 5-6-13-5 11z'/>",
    "metabolic"
  ],
  [
    "ProSeU",
    "proseu",
    "app",
    "#9c74c7",
    "Legal education",
    "<path d='M29 15h6v30h12v5H17v-5h12zM13 20h38v5H13z'/><path d='M18 25l-9 15h18zm0 6 3 5h-6zM46 25l-9 15h18zm0 6 3 5h-6z'/><circle cx='32' cy='14' r='4'/>",
    "proseu"
  ],
  [
    "SDGGold",
    "sdggold",
    "app",
    "#e2c84f",
    "Mastery learning and student development",
    "<path d='M10 23l22-12 22 12-22 12zM18 31l14 7 14-7v10q-14 11-28 0zM50 25h4v15h-4z'/><path d='M12 48h11v5H12zM25 45h11v8H25zM38 42h11v11H38z'/>",
    "sdggold"
  ],
  [
    "PluTrade",
    "plutrade",
    "app",
    "#40bf99",
    "Trading tools",
    "<path d='M12 49h41v5H7V12h5zM19 23h5v16h-5zm1-5h3v5h-3zm0 21h3v5h-3zM31 30h5v12h-5zm1-5h3v5h-3zm0 17h3v4h-3zM43 15h6v19h-6zm1-5h4v5h-4zm0 24h4v6h-4z'/>",
    "plutrade"
  ],
  [
    "SOMN COIN",
    "somn-coin",
    "coin",
    "#c8a369",
    "Somniel test-network token scaffold; no monetary value or sale asserted",
    "<path d='M39 20c-11-7-23 7-10 12l8 2c11 4 2 17-12 9M32 12v40'/>",
    null
  ],
  [
    "Pheme",
    "pheme",
    "app",
    "#f06270",
    "News reader",
    "<path d='M13 14h35q3 0 3 3v28q0 5-5 5H17q-6 0-6-6V19q0-5 2-5zm5 6v7h26v-7zm0 11v12h11V31zm15 0v3h11v-3zm0 5v3h11v-3zm0 5v3h11v-3z'/>",
    "pheme"
  ],
  [
    "Subversion",
    "subversion",
    "app",
    "#719ed2",
    "Subtitle editing",
    "<path d='M12 16h40q4 0 4 4v25q0 4-4 4H12q-4 0-4-4V20q0-4 4-4zm2 6v21h36V22zm5 13h12v4H19zm15 0h11v4H34zm-15-7h8v4h-8zm11 0h15v4H30z'/>",
    "subversion"
  ],
  [
    "Marmaladeum",
    "marmaladeum",
    "app",
    "#f5ab42",
    "Shared video viewing",
    "<path d='M15 20q-4 0-4 4v16q0 4 4 4h34q4 0 4-4V24q0-4-4-4zm13 5 13 7-13 7z'/><circle cx='22' cy='13' r='4'/><circle cx='42' cy='13' r='4'/><path d='M14 18q0-4 8-4t8 4zM34 18q0-4 8-4t8 4z'/>",
    "marmaladeum"
  ],
  [
    "Calliopen",
    "calliopen",
    "app",
    "#b78860",
    "Writing and manuscripts",
    "<path d='M11 24q10-3 20 3v24q-10-6-20-3zm22 3q10-6 20-3v24q-10-3-20 3z'/><path d='M36 31Q41 13 54 9q-1 16-15 25l-7 8-2-3zM15 32h10v3H15zm0 6h10v3H15z'/>",
    "calliopen"
  ],
  [
    "Deltos",
    "deltos",
    "app",
    "#7e9ee0",
    "Mail client and inbox organization",
    "<path d='M12 18h40q4 0 4 4v23q0 4-4 4H12q-4 0-4-4V22q0-4 4-4zm1 5 19 15 19-15v-2L32 34 13 21z'/><path d='M34 11h16v4H34z'/>",
    "deltos"
  ],
  [
    "Mnemosyne",
    "mnemosyne",
    "app",
    "#56c1ac",
    "Photo collection and management",
    "<path d='M15 12h33q3 0 3 3v33h-4V16H15zM11 20h31q4 0 4 4v25q0 4-4 4H11q-4 0-4-4V24q0-4 4-4zm2 6v20h27V26zm1 18 10-12 6 7 4-5 5 10z'/><circle cx='34' cy='30' r='3'/>",
    "mnemosyne"
  ],
  [
    "ChatGPT Backup",
    "chatgptbackup",
    "app",
    "#97c572",
    "Private conversation archive reader",
    "<path d='M12 12h40q3 0 3 3v17H35l-9 5v-5H12q-3 0-3-3V15q0-3 3-3zm5 6v4h30v-4zm0 7v4h20v-4z'/><path d='M10 39h44v11q0 4-4 4H14q-4 0-4-4zm19 2v5h-5l8 6 8-6h-5v-5z'/>",
    "chatgptbackup"
  ],
  [
    "Enumu",
    "enumu",
    "app",
    "#cf91de",
    "Batch file renaming",
    "<path d='M12 12h25l9 9v14H12zm23 4v7h7zM17 21h12v3H17zm0 7h21v3H17z'/><path d='M17 38h21v-6l12 10-12 10v-6H17zM11 49h14v4H11z'/>",
    "enumu"
  ],
  [
    "Axiom",
    "axiom",
    "app",
    "#de6e65",
    "Image compression",
    "<path d='M18 21h28v25H18zm5 5v15h18V26zm1 13 6-8 4 5 3-4 3 7z'/><path d='M9 11h9v5h-4v4H9zM46 11h9v9h-5v-4h-4zM9 46h5v4h4v5H9zM50 46h5v9h-9v-5h4zM13 24h4v8h-4zM47 24h4v8h-4z'/>",
    "axiom"
  ],
  [
    "Calypso",
    "calypso",
    "app",
    "#699fbd",
    "Lightweight AI workspace",
    "<path d='M32 10l5 10 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2z'/><circle cx='12' cy='43' r='5'/><circle cx='52' cy='43' r='5'/><circle cx='32' cy='53' r='5'/><path d='M17 38l7-5 3 4-7 5zm30 0 3 4-13-5 3-4zM30 40h4v8h-4z'/>",
    "calypso"
  ],
  [
    "Seneternal",
    "seneternal",
    "game",
    "#b67f43",
    "Tabletop card game",
    "<rect x='15' y='20' width='32' height='24' rx='2' fill='#30291d' stroke='#dfbb73'/><rect x='18' y='24' width='10' height='14' rx='1' fill='#d3ae65'/><rect x='31' y='24' width='10' height='14' rx='1' fill='#7d4039'/><path d='M22 28l3 3-3 3-3-3z' fill='#603e2a'/><circle cx='36' cy='30' r='2' fill='#e3b96d'/>",
    "seneternal"
  ],
  [
    "Starborn",
    "starborn",
    "game",
    "#676be2",
    "Tabletop RPG character management representative art",
    "<rect x='13' y='19' width='36' height='26' fill='#222444'/><circle cx='24' cy='29' r='5' fill='#c7c4e3'/><path d='M17 39c1-7 13-7 14 0z' fill='#777dd7'/><path d='M35 24h10m-10 4h8m-8 4h6' stroke='#c7c4e3' stroke-width='1.5'/><path d='M39 34l5 4-5 5-5-5z' fill='#e9c37b'/>",
    "starborn"
  ],
  [
    "Wishless",
    "wishless",
    "game",
    "#a6a079",
    "Fantasy adventure game · existing Somniel Projects artwork",
    "<image x='13' y='19' width='36' height='26' preserveAspectRatio='xMidYMid meet' href='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCACBALQDASIAAhEBAxEB/8QAHQAAAgMBAQEBAQAAAAAAAAAABgcABQgEAwIBCf/EAEkQAAEDAgQEAwUEBQgIBwAAAAECAwQFEQAGEiEHEzFBFCJRCDJhcYEVI0KRMzV0obIWNmJyc3WxwRc0N1KzwuHwJIKDkqLR8f/EABkBAAMBAQEAAAAAAAAAAAAAAAIDBAEABf/EACkRAAICAgICAgEEAgMAAAAAAAECABEDEiExIkETUWEEIzJxM5FCQ4H/2gAMAwEAAhEDEQA/AEBxVr60Z64iNuSQ08aellpi9ilCFI8t/WxKiBud8CfDlyovQJMantLYXJUfEzEfpXEdEtpP4R1JPU/DF/7SlFjt8SUSIsdbSphIkLJulT23Qdb6Sm/xI+OKJvM6cpZeRRsvvPO5hkL0uvRtvDgL3SD3WSLbbAfPHkLzjAHue+3GQlvUM674DhtQlTai42/VVJPg4hFlrV626pQO6j16DrgGqeeG26Baju1JyrSNJlznWyEoH4gnchO9gD6Ys8rcPVVSPUK3WXly6ktUdLSpS7hXNXo5hUSdkkK9PdxpXKlDpGTaPXswV6NApOXZNtTUhAF2kDS2jSQblYBNjckq6DfC2dcf5MYEbJ+BMpScyza1RKbQ4rkqqSRLEjx0hko5SAQEi+9tzuomwvjQk2DWaDSIVBWIdQMRlKDH0qCwoDeygT0ubEjsMJ3NPGup5wzEuXQqK1l+hJjiE/T4v6OSzqKil0pSALgkXTb53AxqDh9mWi8ZMqyKk3T2KdWYyyJUFiRrUEgDQoKsDoUbj6WvgcxZQCRCwBWJFxH1ylzotJfk+EVTklSgluOtWpxPQDWR1N7WQO+BGqZKgtQEMJiLTM03W8tooShR/Do6m3qbfXGivsR6hZhTU5sQv1VKgYoW6eUyi1ibE2uNrd8WEnJLXEKoOTNKYTyUgOBB3cVc3P5d8YuWpzYrmSKblapQDy22KfLbI2feQdSD8R3+WL2iZZbprBen04SXTbVJVZwXt0CQBp+mNLtcG6aVqZhyI776eraHkKX8yAb45Khw6VTab52AolwgIJ6AdPzOD+cGLGAiZuzLklipKhPMRjHDqlJL0NAAR5bgqHfewPzxSZSrDnD/ADgUT6YipuGyEqQfOCdklJ+N7EY0BQMppqgfy86hqMiQ6HlynDdRSL3Qn88fnGLgWa5TYK6OQ2/FWGkBttCUhB3W4s9SfKLAeuGDKt6tAOJq2WeNM42VNxpqM3lqoz4bilpTJcIjFpY2KSs7bW6noR3x+1moUSo037YzLVGWK4w2UyYsxhSeUqw0ttJFwQRYXG6jve22A2mZrz7RssNzKplluo09xlK0TS5pASeinAm/rubD4+uDRPCGs5ykwJ1XlwaQIyQtiKyDJLi7eQuLvpsOwF7YUVVTfUYGZh9/3BamVGsNyliBQZwghILXiXAzZXXyoUq+ki3yxeUeorr85+G/Dfh1FhIUtuSpJJ1dCLXuOvmB64+0pqtJfS1UZTc97Wda9goAbWIH+OCOLlxdfrMefHnPMspZLADYShQuQSfMDqFxaxHxGNYgcwlBM0lwB4dwMvUVvM1SZbVMeBEULGzSL2K/mo3A+A+OHdKpcV9gPSLS0oTqLiegPon88KvLGWP5PZpZg0mNUU01yOhypqqC1uMOrSwkMusuKJ81xyygbbX0i1yd/aMwNuRIyi4ykL87e1r97dv+uPOY2bMtUccQFz9lfL8umz6hVqXGcgQ2nJIacRdKNKCSf3Yz3xw4h6OFOUI9FjSFyKzDj1EmO2VBptnSpSdv6QHyCThve0M6qbwfrV5UqJFiyGUzPDNlLi2wtIW2L+oWDfobel8Y3h56NSyvRsqUqdMZfhSJbyZUpegJZcBSWQU9tKEH0upWKMKbDb6icz6nX7m38lz4ed8uUTMlLS5FaqbWpKX7agbkEb9RcH88L3ivlhp5uVJaQjmRlFD6U72Hx+Kb/kcE3s08QIOdsnNw7+FVQXWIDLIb2KQwi29rG60uH5Yvk1GjZmrGcIDaW7Q5vhngkglZWwkkk9zfUL/0bdsJIKMfxHAh1F+5i9+DIgyXmmXFJQFXskgC+Jg2rWVvFTlK16SkaTud7YmLgwkehmeeNVGrOU8/SaW/JckRfFuTKfIcN1FK7D3vUaQCOxG2LzhBwxStt6oy0Og8lKg4lZQrUo3SEn499xYW9Tis445ul5x4mtsOxxGfpxMMx73RzQ4oqse4V5QD8cE/CviG2MxSqVOPhqSXEEh3YtaEBAHwSbXPyv64Jt/jA/3AXT5CfzxD3K+SV0zM1CYrrjcmn+IdXEjMApWW0/ejmn8WlWw/rXOLKo8Gsz8UM/RoVbzEiqxUxH58VtEcBpkpXp5aWr6QqxTdStRO+OOgVescQJ5qbcNmBTEBcOI08+tvxQWvSXNSQVAEBIsLX333w3ZOdct8JWssVKvOJRDYW/G5RUpa1am/e031LAWlNzuASMedmbIP49z0cK4z/LqCdK9j2kS+NBpS3pLVO+xWZSnG5ZQ5zlLIPnGwske7a3wxW1r2Zq3kHiFltOXcwLiyZzb7i5YaCHIzaU3O6dnAboBSpO5vhg5M9uLLdW4lypnh3W46qGxTQl7QhS30lSioAm2kk23N+9sHbOZqZnvN1VqFMSptEGC0yhjSULcUs63FhKuu4SNQ2JJ3OEk5UIBJ/wDfqOUY8gJCivx9ykTl1VQp8CPNkInTo6UeImoYDSX19yEX8oN+gx55cFEFcqVOpMpMmZCAEyOykqYbUq9kLXYpCyL+UG9uoxx51qTkbIGYatR5K3HoqFtFyKk/dEKCXdiOqElW46EXxjml8Us9ZIy7VKVRJaaVEqFQXMVJZSBIX5QkALPRNkg3G/xxRjUuO5NkcIeoYe0jT6Nwv4gNuURYp7kmOiWmPFXoMZzUoEot7qTp1W7b9jg39nziHVeIWVamirOhxmMdLMySsJBcN/uwpXvbea2+np0IGM10Khq4s5qn/btZnTayuNrjrcUHC+pNhpUpXupAN72OyTjozbw0rvDeE1Leebm05pKFKGhQLKV+6otrF9C+yrAKxecalQhPMgGRgxcDiayZqVJkZsk0RtxDVcjMIkpUnSpCib6gCPxJ2JB7EHFfm7N9bhQ1MoabDqR51pSDqT0vb4+uFJwPcezlmmmVcOobXEd0PNh1PMUCgpSlLd9RBvubWABv0w9arSYJlIRMeUiQ4LOKSCO+wB9B64nICNRlCkutiL7KzDlRiyKeh92HHk7JWH1ctHYoAN7Ag7gbb4Lok6kU15MJ5xdPfaaQ0ltBUWikbDSjcD5+mPyr8PnZDzgpzqFMrWFIShX6O3U379MDFTpGYYbrklKC48EDmSVgILYB2Cielv34Pxb3B8k9Qlr2QoKEidGXJnFbaiUawdTm1jt27EY/MvRzSJCG3WlxHkEBTbiTsCeuKSg5tnxZDKZbxbjttKFkpuH3NySVnv03waMS15ldZktRGmxyU2WJKVKFuqbetyeuBOw4MNaPImgaRmMzmIMxNnQlsMvJJ6W2ufp3wSMF+UzJ8LLDCErSeYFXT8ldxsRhLZLrrtKkJS809oBsbpsodrj/AL3GKHNvGCVLy/nSnwp7lMlmpRvs8Jbut9kKQlxOnqDdsnfsrEoQkygvQie4xcSa1UodYpNZSuOp3MrsttpLocKUJZ5XKUlO+xCCOx39MLeGmWmJDWiPET4QSBqbSA86FEXLhHYdB6DDqy5w9f4iZoqtVmNLS9JcfmOuMRtYcctqCQn8IKlfQYqJXDdTeQcxPyFtRERXD4dndLhWtKVLsPxbI6b264qGdB4iTn9PkPkZ88KfaCh5CyDGpseNolKzLHqEl63vxwPOPn5bD54KODEqHEqeeqvTZUowUp5aDKWbyFLdcKHCm2ygLC3bzHvhMy2qbMy/SRFojwcjBLcudstC0IVpCkgAaVXUQbk38vpi9y1VHqTluswfEH7RdMZxlL6ilboLlyRfqQlX/wAsOZQwNe4hWKEX6hpXKywJ6kqcLRSANPIUsn43AxMFr9IRSH3GzUI7ZdPN0ybrUL7WuLbbYmE2BHm7mUfaCooy/wAWawtC9a9TMoO2sVKLaVEn/wAwOPbiXMYnmg1J2C3AmtsRostkGzj3MbuCQLXCQLE9fOAe2CXivTX8256rM8OApEpLSVjdAbbUGxpv8j9b4p/aSrTcCvsUOEppxDZTOkJCd2n9OhI1/wBJASoj5euKEO2o91Jsg12b1cP6FmaDSZNCiR1JRAanoVJlaStCUhy4Fu53F/lh41zJWW8+TWYFfpLFSbjoXyHHSUusA21FKkkEXNvhsMY0yRmysvUyC1DokmcG3woPRmwtTzgVqAGry7G21u3xxobLfEZrMFBciUCjhisNgLkrfcDbv6QqUFNkawq5ue1j1I6S5MbKRUpx5FYG+orW/Z8q0PjUMkxqxSl+IhmcmQ6HAkMgnyFPXXp3sNj642PCy3ReDuTp0vK+Xn6lPZjpHJjLU5JlKBFkgkmw1b7Cw69sBFOzOyyqn1qqwGGszFrwKpLSSVMxlOBVjfoCR+d+2A/2hp/E+gU+SnLSPtLK1SbAdMFn/wAVENrLbunzFtXXUBfci4wLFspAMJQMQJEUfEbizImS5qUxajQm6i4vxFPYqCjHC73WQjp5je9jbr8sJTMeaJVaeTFiJeecuQENArUR6ADfbHlm+gZjpDTE6qQHoTLqyltTqFICiBewuOwt06YtuBOaaVQc4SE1mc5S401nkCe2vQWlagbFQ3SD0J+Avi9MQRdhzUhfKXbQ8S64DR/FcWKC2tfJN3knVsT90sacbM4o8NqbxHMOstTksyFUtyj1Gn6dRfbUPuyPRTa7qB6EHCnoOTOG9bzdFnNZibczG0tMlLsGakKXZXlUrTsVEbHuR1xpBupQosNa2w2rSk28wH7z0HxxDmyEsCOJdhxAIQ3MSHAT2ZoOU8ywJVSeE2sUdhUpx6MVBpS3CpDaSlW90gKN02v0PQHD2nZepsQc6oS48HnEpSZi0N6t+iSo+np6jHlRswxuH3D6ucQ8zNchE0MsRIrKioutpKggoJANnFrUQSB5Ug23whaBOncTM31LirVqXFm0iA65EptKfS4+UuJCdC0i1rIO58t7knqMC2zeTGauq0qCXXEX2isp5HjNQ8qyafW6m+tQcfUVFmMEmxK9IBUT2A2I3viu4T+0TC4pZoVlioU+I3LfYWY8yEVpbeWlJKklK903F7b9R8cAntBUKntV7LuUqHkwU7MMtpc+RKToDkxx69kAg9EqCr3tbawsMeEXgZSabCpVMqkPw1YqcN5+HUY3kuto6XEAAAXBFwFElQudsNC49LPZitsm9DoR6VikOxUxWnIDDjDrwb1PL1gjqbH02scfIytB+0GVeEdpb7iglPKuG3V7mwPS+x9MLr2c+J0ijLi5UzAw3JhuynmIcttpQd5xBWbkm1jt1ta/XHZxS4trg5hSmkx3WGGFNWfUAt1KkJdGtKdwLhw3/q3xgxsW1E05F12MMcy59OUq3ChGa04yxd50uG1/K6kNbb31JT+YwC1jObdWnyJtEory1y6g22zMkICGUuA6ygqPlGoE+9bYA47KVw2C801ebU5qZCmqUioPrk2UVPOJ12F+qrg2PXbpip4ncU28z0+rUKit+HpjlZfqa5mm3iEKQEJGm1xYlR//ADB/GCQFFwdyASxqWmT/AGj5WX6NmVbVMjw5NRDjLfMVZtoruFqQpJBB22A9O2E5Uc0Oz2mI0Zbi41PHMa1EBa3VJCFG/cFIAt9e+PhihvNIU8bo0+RAVuBuPy7YIp+V0eFiMQQlgtEp5ik7uqOkFVu4HbD1xY8Z4EnbLkyDkzkhSpSoynokZcdCnSua2xfkLSpQIaKBYC1iR3/LBi/kaYXWHw042NKHG1KFlaDsDvci3x9MfuS8jTH5AbbSXqWDzJiXXSlK7A2N+vr+WG25Ai8O8rO11Drb0R9DUhmE6oKGhWnVy77qsFatIO/Ta+AfIFNLGIhItoFKrEBx9xqrszJFQY0turS6m1yhKu/T3r2+OJjPmZ8ySq3marVJYGqXJU7dCAkEbAG29tgNrn54mHDBx3FfPDvifmmk0TLsumQlK+2/EhlP4eQGVJK1uD4m9h3+WE7lClfyyz5H+2JQfdnO895cpR8wJuVL9LgWHYXAx7Zjkysx1uXIkul16ZIU6684QLgkqN/TYfIAYcqclIyLl1EHwMedPrkVlBnQ3Oa0l7mXUoq6m7S0pAAt6euFisa6+zCa8rbehLWqUc0zOUJpN4sN4MPITHGlTCCu4CR8RYY86W6zUuNU+sLkv0tuHSUvpalgR1TRve4V1SE3/wDaOwwe5oQus1OcxTWkuohoZiLeWnUtSk7AD4C5P0ti8zhwtGd5UWVJpcSephtUdxUklKmRruVgj1A6bWviUOPcqKH1AyO6/Fr64s2a5U3KhALr0YnWlrzgN6dI8oUFKGk/7t74cOSc0SKg8l1EcttWS2y2STy0oFlE+g2+vrgPynDynw/y23TqlWqXTZKHXCtxLusvXJCSs2JNkm252sMdMzjdwty5TpMRytt1BL7amlxIrLi0rQRYpvYCx374BvLgCGvj2Ym/aTzFw44n5ziVeoZxqsuDDioiogUmClwJ8ylLUHHVpG5I6A9O+Efm7KuRanmd9/Lcic3l8steGZfbtJJCRzCu2q51X3AAt0Ati94x1nLmbc41OuQIX2XTZZQGoukI8wTZS7D1teyRb44FKLnOPSlrbp1NelJbTpJUQ0gfnc4vQMFGtyBypa2qW2W6DlbL9bZkvyJAilCm1JCgl1u42UBYXsbHt0ONB8EuLXDiDUoFKzZleuc9J5YqtTkOOw5BUuyHVMEgBHSwsoAbnvjPeSoUvi3VG4kWI20svBnWtxSkJKvxH4f/AFiyrudK74qPFrUZpT1Be5un32llhQBui3Ta6gSbgYxl2NHuarBRa9TaPtfZ3pTWT5OW6tLdaqUzTJp4hthaU8sFPnG2lBuU3G++3Q4xnw/4u1rhm7XkwYbUxFVhKih2U4pPhlEG60JG2rfptew32xo72lciVfiHSaHnuKWokddJaU/EeeS2uOojmWAWRqvqIsN9um+MdVNlznvIWkuODbSL3O2xv9TgMKqVow8xIaxDE5gzhVJ1FzrUKwavOjcrw65NrhLd7IuLAnrcWvcnrjZeVsyT8xZGpq6hHbjtvtJkiO80ObHWoXUAo7jcn42OMPcOsjZ5zuZtPyc7KLLY1yLSuQ0kke6CT7xt0H1wx6hnHihkXL9Kgpkrmz3Cph9h2KJDzLib3BNt/wB+My49yFBFwsOXQFmBqNNqq5JpHEVx2ovJhyGoZkw0Oa0J8SFFtBKQNzZSyL+l+2OrNESI1Lgq0tuLRSpiXUpFlKUTItf6EHGacs0+u53zE+4JZkVmSlThekLSncEbaiQE9th0t07Y07m3LL0RMYuOcx6HEQyt9W4KgSlRA7g3P540JoQLmb7gmpyViHIrNbqK3nA0wuBGU0whWnVYaUd+vmO/zxRw8rU6ktKmVZ9uDCLiQlTu3MUke4B379MHNGoYj50yrAQh51UqEH6rJd3RpTulttO4TY2Fz87DA/7RC41Wr9HolHi8mHHQp/xDp8+tRKbAJsAmyQfXGgm9RMIFbThgUOFXcviVTVokqKgh5baraCSSq6TuO9jgnomQZWYJkOfISyIqUaSErKPIFdE2FxuCN8LrhvnN3IcDMjiGI6570RsxxJa1gqFz626E9e5Hxw1uFHEJ/MNFq7lefbb8Ny3mVJaGoqWsgjSm2oAi4v8AXAZN1uuoeMq1XLvOFOj5f4bVc0phC1So62tcZlTiASCFX3sLC/mUbbH5FOVPMNQzLkqjUqG49HqNFjqjImR1cm7Kmkhxs7bkkWsLdL3OC7PPEqj0LIsHK9VjvsVB3xIRMeKuVoDqrrUEGyjq2AUCBa/phDw83ik8QUVJhpLtMYT4crcB0rSfeVp9Df8A7tjcSGrMzK4sATncyxJi6UlLidSQsAC+x6YmG5mOtU+ZKjuMxXr+HQlzl6lI1C/ulPa1uu+Jhwyt9RXxL9xQVbJ32DnxiDPKUtsVZDTiHCAHEB0XB7bp7emNKppKqtxCrLUdtzwsFSdMhTflS+AjypUPKAlJHlsLH1wtOP2WAcxPOQkFxcdKZT+gfo9OydvS9h9ce1Ez8Mv8OKpKiyX28xSZpCC+4SlJcFy5Y7WQEq3O97Yka3UESpQEYgy4z/xmoPB55+l0ppNbzCbKfTe7MdWxHMI6q293r6kYQGZPaEzZmacp+dMlOtg3THS9y2U/JCRb87n44sm+GeYKkw/ObodSnMBRKpAjqOpR6qNxc9b374GpuWUx2XlLSEFs6VpVsUEdQR2w9EQfkxDtkb8Szpmb5GaIrz81T5LJCfvHipPS/TawGKouqmuLlK8sVo+Xy7H4gdsfNCy43KWF6FOMX2vexPrbB/lXIkjOlV8BEKkRm0BUh5CNXLQTpAA7qUdgPmTsDjSVXqcAzDme/D7hPTM0zYknNNRZpTUsAoYemoYdcbPQpCvMb4s/aB9nBvJuQ11bKsky6VHs5JbfWFOpbJtrSsWC03tfvb1w/sp8K6HSJcAKoyZNQ1FpM2SvmuFKR513ItsbDYC9zthde0bRqrw9yPUIVFjrfodSWiOGGkDTBKyQs29HLgCwsDf1whcpOQUY58QGM2IkPZlqLeT51RqclxCUakIbQka1qWm5J0i2w1DckYKMxUKKc9zK9HedlQX5rkhKH44SChYOrYE2947EHpjq4N0Ol5afp71XSkwUBS3SUlVnNJKSoAE7n/LF9miXHqLk2SwnkMvPOOtNW0lKTewt2v1t2vg2a8hIgIn7YBj74i5e/wBMnDCAtqoJYFRQxUYTrySWELCPMhdt0pOpVjba3wxmziZwIrdDrdOgNQnX/GRUqZMBRkkqvpWkLCEgm4uB1soXvvh3ezZmWS9KiZZdkuv011h1LMVxWtLSQgOgpH4R5lg9jfBHxd4wOcF40CHEphmVKclT4Zef0Nx2wdN1abkkm9gPjv2wlCyNqI1grLs0FeFNayPkCA5RYMVymSQrkPPkguKdJ0krubhVxY7WBFsK3iMW6VWlTU12U3TKmX1h2InmASGl2bWNx1sgmx7k45uGMmv574nVbOTGSoWZHHVuh5lRDMaO4oAApUrYqCRsDfqSet8dlYrbVKysKZmCNGak0pZS22uOpQS5awFwdlagOosfXBhdW+zB22X6hVwz4f0rN2eBmZx5QWyyzVHqew0OWZJuNJIPddlgW6g9MOOuUAVSMhlzyKfWUaVb/iv1HyOBX2XqtDqfDJilNSYzdYjyHTLSdCXX0nzJXbqbJVp+GnBpnWqZpos1crL8OBWokSG3KFJdbKHnUAqS4WnQfeSdPkUD7wtvsQJO9fUJQNL+500/KizVm5CElCS0pKb9SLm2Bedw6Sa05LetqRHABcBsFWVfb69cfELjrkbiplCoUGY5JotTnxFQkU9xpTry3FbAtFA86gqx02CticBfDziDm/IUePAz7TajIoEg8iLWUN88tLvpShSkkkpJ233G3bBeQ/uCCp/qCE7JzkdlsBsp57iY6yod1NnSPh2/LFFmd9rKEukU1DK5D0iM4FuNrKVIHuoII9TfY9cPLPUVqbU6PU46lux/tBu5aSFtvNJb0pUEjqQSsAdfMcKHMmVqtmV6q1WVDMWSCRHQhRRyOWoWBT39De1icGMg9wTjPSwSriWKtTaRJmLckzUqRGS1JUpRKAhNgOoA1BZ23tf4YsU5MgzKVIpwpUg1l+Ql9M1SbIajhCgpIBN91Edvri8pyoP2HGlVGCqAhtxHKdUyPN5CFgLve5N/kDbDOe4scO2KmFttwozRbSEMuLb1KKNBKdKSsC5So7k3t03wl8jA+IjkxIR5GIVxcmgoahylKulALSragps+6f8AL6YmGnm3iFlPM9YcnRVxm2lg2aj2KW7qJsdKAL2I2AHXEwwZWrkRZxoDw0FeHcmpZiadp81xkLi01yPMnPkq5jQ1jy7jz+pN9vNjj4SRlfywgw5dOROKWnnmXHk6glYbBCtPS+21/XAsqsVijypsKYwpyW87yZUoANmSzrBWhRG1yUgFfpcHDzqMGbw+bp2YXKbGfYhw1vVEsPlKW0BH3ha2OsjUogEi4GxuRjH8ePualML+oVUavo8NOkTHFNxqam8lwnYBIUXD8bFNsZPznV4/EHPVWqMSKYUKc+lZbJBNgkbn4m1zh/ShXK1w9zQxJhQ6NHl0gyYMRjVrOslwhSiohRKLE2A8yiO18IXLLSG50cJYU846tKEtob1KWT00jucdiAFmbkO1AztepColGd5SCylI+7JG5UCO3YdfjhsezPU24catMQgl6euShTjSlALW1osmx9AoLHzI9cLjNC5r9bfoy2/AmO54Z1sWU4pfcXBPr0G+BOqOP0CpsP0mY9GkIOtDjRKFoIP59R0OCouKM6whsepvmn5jamqWhMVbLjFkqQ4LEAi+xPXCR4/cVKfDytX6fUpLEWVNWmNCjFV18sK8zqgNwLoX+SR3wr4ftG56jLQuVEp808sNqKmVo5luiiUq2Iuemxv8sKHO9elZ7zuKnmCQjmuJAW22ghtttPuoT1sOvXrvgceA7W0zLm8eIfZbzxSpUdTECaxIdSD90kFCz9D1xUR8wvVSqqjoUUx0OFSl36gdsVmRuEtY4qVOuzMpQUr+xI6XiG/IZCtVkob9VmyiBtsn44FYtdrdGzBIpTVMbaktuKafYfbVzQpPvAg2sQb4rCCzrJTkahtNb+z5KXkyM5mtQs27KebU0LXcjAjmbnuNIWLf7tu+CHjBCHGHM7DrEFUeDCStluSu6Vvt6tWtY7Iv7qepvc+mAjhexPqmV6RSVlhsgOgtMqC0R2XFXccUoH3reUA9zbffDuaqceO61DYZAdK9OkggKtskK22SBv8AG3zxA7FWsdy5FDLz1PDhvlxynUxFNTHBhwiG0oj/AHfOKxqKnAPQEbA79+mAnjzw2o6EOvsrWmbLC3lxXVlwLOkjUknfym23S1iLWw0233mZUhVHkxzK+7VLjqUVIURcABY90qG3Q9Abbbg/EqVNTRVzqk3GSuLHeQ24ytTjjpX7qDsLAfDqR2GAUnaxDZRrUX3s3Np+yqfKkBiOzS5rD77jbP3i0qJJUVegOx+BPpbDc4scW8r8KVNMTqratNKU9HgQ2OatKFCxQ4kEAIWNjcgnYjoMLzhdlaXTZkKmFotuzqWEOoWRoRZKSVKud7Ba9upNsVPtAcHa7nGfPzPTJDlWDryWolKgxUIDKAmy3HnFLAv5TdViTsNgMUeLP5HiT+Sp4jmVHCVxGfvaDh5gytQDGpTP38xp95J5JUlSVrB7+ZQ0ptc2w+OKjlBpuY6C/XcwsUNiQl+GuJMB8PUWCm6mlqPlQpKilSTe+M28EalmHgXW51VzBRlpy9ICY8mTDksvLbUDdJSlKiVjcggfS9sPjjCjJPG7hrFcFXghlp7mxX3X+TpWUlKk3Vayt+hHbpjMg8x9TsZ8D9ynYQMns1aU7WY9ay65VY6GEsIUpcRb5SL6lEggrUi9rmytXXF/XszqyrTKxHXDZkc5brvLQ4XXDYC4GkHTuOpGK7J2Rm6JkLL9H0rj06igSil66XZswXKXik7pbSolSQd1EINgBups4ZizEiQVxqtORHWtSyecq9/KnfuCCSLYAYhkMZ8hxi4NZnq9dqVFbpNSZcMJhKwyythSQCbqO9t9+n5YoFZIk+B5yogjKBaW2Cj3bAbWt1OH7Ts0VPLHCCHGpsl1NWlFtxydbmSPMS5pC1bpSAkJAB2BOGbmziLLytwvqzMJTYqTVE1vz1pBfMpSVArB7EW7dNrYfZXhRJyA3LGZSpcaFEMtDziEuc4k89WlZ8qbXAG2Jj8j58rsJvRInyVrPnCyw2tSgd7kne/X92Jh2hig6zt4scRY+UKlVKTOoqX64h8PtLbkIW2hs91EDUCd/JYbHtbANX+OtUz5Q2MvVesoplMSlDQbajabpHS67Ejba5vt1GObOGXSmW844hSpj7tytSirUpXcnr3Hy+mGRwm4M5YzbmNdNEUVZj7MQsPyFcltLpJLylKTbSEgDqTtfCv28a7GNrJkfUGXLXF6pfySpTVNy6mrPQUpgoeQ+EDSgJCdQ3OojoR5SDfYYIKdwrboObX6owEiOphRZjqBJYdNrhJ6EWCgPS9umE3nTKH+iDibHpNPnaqFUkpkMtXLnKUkKGjV6Xt9Dhj5ojVuucP6TmWfWVvy3XWE0OmQU8pJf5gCC4bkuL0g37AXwkgcFTwY4MbIYciNCsO0nKDUrNMqlMrnwG1pL6GwHFk2A39bkDUdwL74z3JiM5pzfUaq0g8mVIU4hGm1yqxPl7bk98abzLQoWaaPUKAJCGnJzekWvZKxZRIv7wCkjp6YU9eyBT+CtARWq/mKPpfUWkRYsZTjshdvcaBUL7dVGwT1J6YXjP8AuNcUbPUEKJkxOZZ7qXFrjwm3OXztaG0LI94hatrA3AAHY74uM4+zNRDQnplFrj6JzwKtMpxDzDnwK0gFPp3A9MIyRDm50qJaffebpyRpYiKCVaGwfKFHpe1r2tgny7liscPi/OpUpxxpYTeEtz7spB83l6G4v6HbbFerDkNI9w3a8TWXArLdD4YcHoktmoMR3uY7JqjjygjXJQlSSxudwiwAt1tf8WM4cGZiHeIlQq8mVEiypbMmTImOpCpBW8sXDXWxsSB3A362wb8RpEPKeSMpuS1xwxIYem60yUvF151aTYC/ZtLYuNu19txvL3FbL+bKaiiQ6TKRXnQW40hcFtWtavdQkg3v6DClBonu4xitgfUczleg0ujhulPQ3EOqAQtJQy0Lf73a4tv3697Yt6JFiVKGX0VYrkFZWZLBCkFXbcEkD4YXGeeAFSq0lSG4khtmwkuLdCSjUAAbKvpKj063PpgFl8L63w5kRalGYejaNm7Gza/UqKTZXyBsLYAIpHB5jTkZTyJo5uniBHMS3hEvLLrzzagFP3J6EDvt19e2KSUpOdK87TFJKYDXu2T3uEgEfna3rvhSZa45SlSWoOZY7jj6U/dz2EXCgPdKkjoenmT+WCmmZuhSqJmV+h1REmf9nP8AhwggOa+WpWroDe46/DA/Gw7mjIpHEI6jxfyPlfOjbbsuZUZ8OQ6iUmGwHGmwpsoUgKJAVbbZN+lsNqkClVnL/wBo5dXFm0uZFWpsO3S0q4IsoHoOoUOo3x/NelzlMxHnElS3dJOyveOGxmXP1RonC/LeSYdQ5KKlGNVqBYJJ0vqJQxf00i6uxuB63qb9PVAGSr+oJskQSzmxFYzAIUCRHfcjH712M6HmEqH4UKtZXz3tYb4tqZl+ZWqDGdfQh9l19aW02+7bWg21qBOxAN7i+AV2M5BlpQ2sqZKTe/W9jtt8saB4cRaXWMrZKpMQyG6nUn3YElaFWaZHNUVOWI3cKVaQL2sbkbDDn8QKiU8mNx55siinQIUKKpbvhGG20rC76tLYsFX3VcC4v364BczZWU/UVLX50vJL4QhItuQSLDbY/wCOGxmTLT85SEaeTGQiyfLckgbXPwtihYpD0mqwSGf0SOS9pVsNQFlgdxtYnqMRI1S51uCaqSlyktRiOXymkWHqQ3b/ADx1Zmhrq0OptBKuSplDaht5iR0waVaiNNzdLbandWw8pGwAv88XyMltKddSuOVvyC0tKQnytC/c9AQPywe/uDpcVNC4SeNprThpMucseVS4qkJSgj8O46gW/PExpHLkJul0puOkKCUqVbSm19+v1N/3YmFHK0MYhP5+vuNVOuc+XDE2DFU46qOlJv5bglRG+17j4j6Yk+vUbIlLKaVVXGq1KbUHorC1KQgLT1K9vLbT6nyn1wT5gy/IUmczToSmWwp1DlQmvpasFKCihpPVZ821rXv0GFpWuGFbkta6QpVQiU8qTKkvvtpU0LeUhIJARbcEkixNrdMOGrcE8RTbL0OYOUWjV3irm2m0ikPvVOtSCgXWrUhtKTdShsAhO97DoLC5OGBwqzL/AKLM7RaTX43g5VNlO+N8UbtIQq6S6jtcXJCh/SHfHtlfIIyxTJFZkZjboE8u/dux4zhcssWItYahuenQX7b4X1YomYarmB2fVeeUKSpCJE8EKdQpRXzNx7pUb3I2vvg7D2vqLpsYDe5rTK1YzLm7M0KtSk09qhLuuHT1TlB1+6VEFKR5eY2ANSd/evfGbvaMzFMzlxYqTSysx6SvwMdgjSGwACtVvVSr/kPTHJR6/X6YxHch1IQX4xUUPv3XyFKuToBvo1XvcHzfTHG/kLNtflCoPy4kpU9xbocSsFUhZupVgFXJ67dvhjMeMI2xM3JkORdQJwZegS3pbSESmY63FAJCzt9cM2Rl+ot04v8AlkNIshxcdVyD1BAIBP0wvG8jVppxpLsJpSV7gNt3Kh6g4saVlvNdOVqg2hkuBOlyRy037ApV5Thpo+4scepTcTJDkqmUqP4ZKEQXHmmpQJ1KbUUuBvSTbSlS1EW383wGK7KM9yhS41XTOV4+CsPxwmyglafdOkgjY2t/0wx6nkStV2moRUWWQs63wiKSoaylKTt1sSATa+4GKaFwcrMphhtmApKEq+8fQsFfe6dBsrUTawIsBvvggygVFlGJsCcdUz9Xs/VUzMxVV+etXRDirNo+CUDyj8sHHDLiTIyZmGLCir51MmKEZ6G8OawNZ0hzQdrpJB26i474B5fDKvUlvmOQZayVEcpgIK/qNV/3Y96Nk7M6psZxjLFSikLBEl5JC0WPvAevcXxxCkVNBYGz3D+nLg0HNtUbr1Kjz2EMyGQ2GSWw+LqbUnTYoTqGk79x6Y+eF+cMq5Tmh6pU9FSdcRpXHsStlfZKEkgFJuoEqv2wwJ7NLzfUX5K8mTA4LBUSQsFyYu4HmIWEtjcqVYKNkmwucXNOy7RG3kNVDLbtCDkjwzKI7aG33SANTp1JGlrfYqXqNthicsKoyjU3YiIzvwvpdXVIzBlutUunwFuFAplRloYdjmwOkHdKk26HY9t7Y8eEfCyn5wzcuPXMyQVU+Gy0VKhzELKgb6W0KV0Cd9VunTvfGkJvBzLcl59IeZU9GTqLU1xKyCq9tY1+UEj0GKyPwWj8lCoiKNOmJFlNsuIZTqO4Askg7evp9cEMw1q4Jw+V1BrjBwwyVROGtVXRfCwZrStaVIkcwOraUnYalEklKjax2N+uM20ziHW8tQorFLrLkYRZC5TOgJOh1SQkqTcXBISPy9cakf4NT5bMuTV6NAZRHO6kTG0IWPUXFgLepG+Kt6g5epzbKl5aSEXAMyUw0nlH+sAb/wCeCTIAKPMF8ZJscRU+zrXc01bi/RBTpE2cHnwaiC6txJjndwu3JFh1BPe2Nm5hkwssyta2XEslaC66wAQwlStCXFXO41kBVtwDhQ0ZihU1CZggIKeYUmp0sJDZTe4LnLVqAHxxXSpMWuvCkhypwIpbcUVpaKY6ytd1EHzEKVywb3INhhb1ka+oxLxrV3HPS8yzswTpcDLjLFVYo6ltTKnOWQh+Va5ZZAtex2JuABbr3atM8kVvW223IUhJd0XI1W3tfe172xknJrNFElplDztVprJKVBZW1MikkHU0QQlJ1bqUE6jfdQxonJeam6609IKPBc1xYQyrUpSiDa6nPdvYA6R0BwjItdR+Nr7hmo3O9gfniY4y2FWOv5eY4mER0x9x2/m9E/bX/wDFWPvgp/qVQ/u1z+I4mJhx/wAcX/2yyq386k/27X8CcD+dv9Qif3OP+KMTExidia3Ri0pH6asfsQ/iOLDh5+qqP/ep/wCEcTExWepCOxNNxP1NF/Zf+QYBeKX6jifJP+AxMTES9y9uom3v5xU3+7Wv+KnDN4w/ziy7+2t/82JiYpb+Qkq/xMYNI92f+2O/4YZif1ZH/sj/AIYmJiVvUpHuKzgj+vswfteCZ/8AWdd/aU/w4mJgm9zE6Epsqf60n+7k/wAbmLDiB+qsr/trX8AxMTG+xO/4Tqzh+oZn7Kr/ADx4S/8AZ9H/ALNv+AYmJjB6nHsxD079Z5i/slfwnDByT/s/i/1v8xiYmKmkqymi/wA40/tr/wDCnD64X/pa7/6X+eJiYXk6jMfcLD7jX9QYmJiYlls//9k='/>",
    "wishless"
  ],
  [
    "AMAL COIN",
    "amal-coin",
    "coin",
    "#df8d9f",
    "Somniel test-network token scaffold; no monetary value or sale asserted",
    "<path d='M32 46C13 34 16 20 25 20c4 0 7 3 7 6 0-3 3-6 7-6 9 0 12 14-7 26z'/>",
    null
  ],
  [
    "CERN COIN",
    "cern-coin",
    "coin",
    "#81c8d9",
    "Somniel test-network token scaffold; no monetary value or sale asserted",
    "<ellipse cx='32' cy='32' rx='20' ry='8'/><ellipse cx='32' cy='32' rx='20' ry='8' transform='rotate(60 32 32)'/><ellipse cx='32' cy='32' rx='20' ry='8' transform='rotate(120 32 32)'/><circle cx='32' cy='32' r='3' fill='currentColor'/>",
    null
  ],
  ["Scholarship","scholarship","app","#d8a968","Proposed privately funded educational initiative","<path d='M9 19l23-10 23 10-23 10zM16 27l16 7 16-7v10q-16 12-32 0zM50 23h4v17h-4zM11 44q11-5 20 2v10q-10-6-20-2zm22 2q9-7 20-2v10q-10-4-20 2z'/>","scholarship"]
];
export const PORTFOLIO_ICONS = Object.freeze(Object.fromEntries(specs.map(([name,slug,kind,color,description,art,route])=>[name,Object.freeze({name,slug,kind,color,description,art,route})])));
export const portfolioLink = (icon,base) => icon.route===null ? base+'trust/portfolio/'+icon.slug+'/' : icon.route==='' ? base : base+icon.route+'/';
// Tactile front-view leather-textile patch: padded diamond quilting, stitched
// perimeter, fine woven grain, and a raised cream appliqué of the original
// app-specific symbol. The non-app generators below are byte-for-byte unchanged.
const mixColor = (hex,to,weight) => {
  const n=parseInt(hex.slice(1),16), m=parseInt(to.slice(1),16);
  return '#'+[16,8,0].map(shift=>Math.round(((n>>shift)&255)*(1-weight)+((m>>shift)&255)*weight).toString(16).padStart(2,'0')).join('');
};
const appPatchSvg = icon => {
  const c=icon.color, dark=mixColor(c,'#160710',.65), deep=mixColor(c,'#150a10',.41), body=mixColor(c,'#160910',.26), mid=mixColor(c,'#302019',.13), light=mixColor(c,'#fff1d7',.15);
  const art=icon.art;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" data-style="quilted-embroidered-patch" data-applique="filled-fabric">
  <defs>
    <linearGradient id="patch-edge" x1="0" y1="0" x2=".78" y2="1"><stop stop-color="${light}"/><stop offset=".18" stop-color="${mid}"/><stop offset=".57" stop-color="${deep}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
    <linearGradient id="patch-base" x1=".1" y1="0" x2=".85" y2="1"><stop stop-color="${c}"/><stop offset=".56" stop-color="${body}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
    <radialGradient id="quilt-pad" cx=".28" cy=".17" r=".99"><stop stop-color="${light}"/><stop offset=".35" stop-color="${mid}"/><stop offset=".76" stop-color="${body}"/><stop offset="1" stop-color="${deep}"/></radialGradient>
    <linearGradient id="cream-edge" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff6da"/><stop offset=".44" stop-color="#eee1bd"/><stop offset="1" stop-color="#aa8d6f"/></linearGradient>
    <radialGradient id="cream-face" cx=".25" cy=".15" r="1"><stop stop-color="#fff6dc"/><stop offset=".46" stop-color="#f3e5c6"/><stop offset=".84" stop-color="#e1cba5"/><stop offset="1" stop-color="#c6aa80"/></radialGradient>
    <pattern id="cream-woven" width=".83" height=".83" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><path d="M0 .15H.83M0 .61H.83" stroke="#fff9e8" stroke-width=".14" opacity=".42"/><path d="M.2 0v.83M.62 0v.83" stroke="#a78d69" stroke-width=".13" opacity=".28"/></pattern>
    <pattern id="diamond-quilting" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="15" height="15" fill="${deep}"/>
      <rect x=".16" y=".16" width="14.68" height="14.68" rx=".92" fill="url(#quilt-pad)"/>
      <path d="M.75 12V2.25Q.75 .75 2.25 .75H12" stroke="${light}" opacity=".49" stroke-width=".38" fill="none"/>
      <path d="M14.25 3v9q0 2.25-2.25 2.25H3" stroke="${dark}" opacity=".75" stroke-width=".43" fill="none"/>
      <rect x=".52" y=".52" width="13.96" height="13.96" rx=".85" fill="none" stroke="${dark}" stroke-width=".34" stroke-dasharray=".45 .95" stroke-linecap="round" opacity=".84"/>
      <rect x="1.1" y="1.1" width="12.8" height="12.8" rx="1.2" fill="none" stroke="#fff0d7" stroke-width=".16" stroke-dasharray=".35 1.2" opacity=".27"/>
    </pattern>
    <pattern id="woven-grain" width="1.1" height="1.1" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
      <path d="M0 .16H1.1M0 .73H1.1" stroke="#fff8e3" stroke-width=".11" opacity=".19"/><path d="M.24 0v1.1M.82 0v1.1" stroke="#190d13" stroke-width=".12" opacity=".17"/>
    </pattern>
    <clipPath id="quilt-clip"><rect x="5.2" y="4.6" width="53.6" height="53.8" rx="12.3"/></clipPath>
    <filter id="patch-shadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="1.9" stdDeviation="1.45" flood-color="#171013" flood-opacity=".42"/></filter>
    <filter id="applique-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".45" dy=".95" stdDeviation=".65" flood-color="${dark}" flood-opacity=".91"/></filter>
  </defs>
  <rect x="3.3" y="2.8" width="57.4" height="58.1" rx="14.3" fill="url(#patch-edge)" stroke="${dark}" stroke-width=".55" filter="url(#patch-shadow)"/>
  <rect x="4.2" y="3.7" width="55.6" height="55.8" rx="13.4" fill="url(#patch-base)"/>
  <g clip-path="url(#quilt-clip)">
    <rect x="5" y="4.5" width="54" height="54" fill="url(#diamond-quilting)"/>
    <rect x="4.8" y="4.4" width="54.4" height="54.2" fill="url(#woven-grain)"/>
    <path d="M5 50C11 59 51 59 59 50V62H5z" fill="${dark}" opacity=".13"/>
    <path d="M5 13C9 3 51 3 59 13V4H5z" fill="#fff8e3" opacity=".08"/>
  </g>
  <rect x="5.5" y="5.1" width="53" height="53.2" rx="12.4" fill="none" stroke="${dark}" stroke-width=".55" opacity=".66"/>
  <rect x="6.25" y="5.85" width="51.5" height="51.7" rx="11.6" fill="none" stroke="${dark}" stroke-width=".43" stroke-dasharray=".45 1.05" stroke-linecap="round"/>
  <rect x="6.85" y="6.45" width="50.3" height="50.5" rx="11" fill="none" stroke="#fff3db" stroke-width=".17" stroke-dasharray=".4 1.15" stroke-linecap="round" opacity=".38"/>
  <path d="M5 18Q5 5.1 18 4.8H46Q59 5.1 59 18" fill="none" stroke="${light}" stroke-width=".64" stroke-linecap="round" opacity=".68"/>
  <g stroke-linecap="round" stroke-linejoin="round" fill-rule="evenodd" transform="translate(32 32) scale(.94) translate(-32 -32)">
    <g fill="#c5aa83" stroke="${dark}" stroke-width=".72" filter="url(#applique-shadow)">${art}</g>
    <g fill="#a98d65" stroke="#b49a77" stroke-width=".65" transform="translate(.12 .38)">${art}</g>
    <g fill="url(#cream-face)" stroke="url(#cream-edge)" stroke-width=".8">${art}</g>
    <g fill="url(#cream-woven)" stroke="none">${art}</g>
    <g fill="none" stroke="#ac9473" stroke-width=".36" stroke-dasharray=".38 .83" opacity=".86">${art}</g>
    <g fill="none" stroke="#fff9e6" stroke-width=".23" opacity=".5" transform="translate(-.16 -.20)">${art}</g>
  </g>
  </svg>`;
};
export const portfolioSvg = icon => {
  if(icon.kind==='app')return appPatchSvg(icon);
  const c=icon.color,art=icon.art;
  const defs='<defs><linearGradient id="tile" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+c+'" stop-opacity=".96"/><stop offset="1" stop-color="#171b26"/></linearGradient></defs>';
  const app='<rect x="3" y="3" width="58" height="58" rx="15" fill="url(#tile)" stroke="'+c+'" stroke-width="1.3"/><rect x="6" y="6" width="52" height="52" rx="12" fill="none" stroke="#fff" stroke-opacity=".14"/><g stroke="#fff8ec" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+art+'</g>';
  const coin='<circle cx="32" cy="32" r="29" fill="url(#tile)" stroke="'+c+'" stroke-width="2"/><circle cx="32" cy="32" r="24" fill="none" stroke="#fff7e2" stroke-opacity=".64" stroke-width="1.2"/><circle cx="32" cy="32" r="26.5" fill="none" stroke="'+c+'" stroke-dasharray="1.5 2.1" stroke-width="1.5"/><g color="#fff2d5" stroke="#fff2d5" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+art+'</g>';
  const game='<path d="M23 13l-6-7m20 7 8-7" stroke="'+c+'" stroke-width="2.5" stroke-linecap="round"/><rect x="4" y="13" width="56" height="39" rx="9" fill="url(#tile)" stroke="'+c+'" stroke-width="1.5"/><rect x="9" y="16" width="43" height="32" rx="7" fill="#10131c" stroke="#f3e4cb" stroke-opacity=".45"/>'+art+'<path d="M13 20h35" stroke="#fff" opacity=".13"/><circle cx="56" cy="26" r="1.5" fill="#f4d7a0"/><circle cx="56" cy="33" r="1.5" fill="#18202a"/><path d="M15 52l-3 5m37-5 3 5" stroke="'+c+'" stroke-width="3" stroke-linecap="round"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'+defs+(icon.kind==='coin'?coin:icon.kind==='game'?game:app)+'</svg>';
};
// Site-only appearance: fine charcoal enamel, warm-gold rim and individually muted motifs.
export const portfolioDesignColor=(icon,style='somniel')=>style==='stitched'?icon.color:mixColor(icon.color,'#d8c5a4',.38);
export const portfolioDesignSvg=(icon,style='somniel')=>{
 if(style==='stitched')return portfolioSvg(icon);
 const accent=portfolioDesignColor(icon),art=icon.art;
 const defs=`<defs><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f1d6a2"/><stop offset=".40" stop-color="#9b8054"/><stop offset=".7" stop-color="#493c2b"/><stop offset="1" stop-color="#d0af77"/></linearGradient><linearGradient id="face" x1=".1" y1="0" x2=".9" y2="1"><stop stop-color="#343943"/><stop offset=".55" stop-color="#1b1f29"/><stop offset="1" stop-color="#0c1018"/></linearGradient><linearGradient id="motif" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${mixColor(accent,'#fff3da',.30)}"/><stop offset=".6" stop-color="${accent}"/><stop offset="1" stop-color="${mixColor(accent,'#42382b',.25)}"/></linearGradient></defs>`;
 let shape;
 if(icon.kind==='coin')shape=`<circle cx="32" cy="32" r="29" fill="url(#metal)" stroke="#9b8054" stroke-width=".6"/><circle cx="32" cy="32" r="26" fill="url(#face)" stroke="${accent}" stroke-width=".8"/><circle cx="32" cy="32" r="23.8" fill="none" stroke="#e8c48c" stroke-width=".6" stroke-dasharray=".6 2.1"/><g color="${accent}" stroke="url(#motif)" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${art}</g>`;
 else if(icon.kind==='game')shape=`<path d="M23 13l-6-7m20 7 8-7" stroke="#d6b579" stroke-width="2.5" stroke-linecap="round"/><rect x="4" y="13" width="56" height="39" rx="9" fill="url(#face)" stroke="url(#metal)" stroke-width="1.5"/><rect x="9" y="16" width="43" height="32" rx="7" fill="#10131c" stroke="${accent}" stroke-opacity=".7"/>${art}<path d="M13 20h35" stroke="#fff" opacity=".13"/><circle cx="56" cy="26" r="1.6" fill="${accent}"/><circle cx="56" cy="33" r="1.5" fill="#18202a"/><path d="M15 52l-3 5m37-5 3 5" stroke="#b89962" stroke-width="3" stroke-linecap="round"/>`;
 else shape=`<rect x="3.3" y="4.3" width="57.4" height="57" rx="14" fill="#07090e"/><rect x="3.2" y="2.8" width="57.6" height="57" rx="14" fill="url(#face)" stroke="url(#metal)" stroke-width="1.2"/><rect x="6.2" y="5.8" width="51.6" height="51" rx="11" fill="none" stroke="#f8e9ce" stroke-opacity=".12" stroke-width=".7"/><path d="M8 19Q8 8 19 8h26" fill="none" stroke="#eee3cc" stroke-opacity=".22" stroke-width=".7" stroke-linecap="round"/><g fill-rule="evenodd" stroke-linejoin="round" stroke-linecap="round" transform="translate(32 32) scale(.90) translate(-32 -32)"><g fill="#06080c" stroke="#06080c" stroke-width="1.25" transform="translate(.4 .8)">${art}</g><g fill="url(#motif)" stroke="${accent}" stroke-width=".45">${art}</g></g>`;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" data-design="somniel-enamel">'+defs+shape+'</svg>';
};
export const portfolioImage = (icon,style='somniel') => 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(portfolioDesignSvg(icon,style));
const catalogOnlyIcons = [
 {name:'REAlity',slug:'reality',kind:'app',color:'#9ba4d8',art:"<path d='M9 21l23-12 23 12v22L32 55 9 43zm5 3v16l18 10 18-10V24L32 34zM18 20l14-7 14 7-14 8z'/><path d='M30 35h4v15h-4z'/>"},
 {name:'Shellagram',slug:'shellagram',kind:'app',color:'#84aaca',art:"<path d='M10 14h44v32H30L18 54v-8h-8zM15 19v22h5v5l9-5h20V19z'/><path d='M18 29l28-7-8 17-9-5-5 5 1-9z'/>"}
];
export const projectPortfolioIcon=name=>[...Object.values(PORTFOLIO_ICONS),...catalogOnlyIcons].find(i=>i.name.toLowerCase().replace(/\s+/g,'')===String(name).toLowerCase().replace(/\s+/g,''));

