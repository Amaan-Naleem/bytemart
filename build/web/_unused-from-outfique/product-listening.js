
//async function loadProductData() {
//    const response = await fetch("loadProductData");
//    if (response.ok) {
//        const json = await response.json();
//        if (json.status) {
//            //load brands
//            const brandSelect = document.getElementById("brand");
//
//            json.brandList.forEach(item => {
//                const brandOption = document.createElement("option");
//                brandOption.value = item.id;
//                brandOption.innerHTML = item.name;
//                brandSelect.append(brandOption);
//            });
//            //load brands
//
//
//            console.log(json.modelList);
//            //load models
//            const modelList = document.getElementById("modelList");
//
//            json.modelList.forEach(item => {
//                const modelOption = document.createElement("option");
//                modelOption.value = item.name; // datalist uses value, not innerHTML
//                modelList.appendChild(modelOption);
//            });
//            //load models
//
//        } else {
//            showNotify("Unble to load product data! please try again later");
//        }
//    } else {
//        showNotify("Unble to load product data! please try again later");
//    }
//}
//


var modelList = [];
var brandList = [];

async function loadProductData() {
    const response = await fetch("loadProductData");

    if (response.ok) {
        const json = await response.json();

        if (json.status) {
            loadSelect("brand", json.brandList, "name");
            loadSelect("pCategory", json.categoryList, "name");
            loadSelect("pBadge", json.conditionList, "name");
            loadSelect("colors", json.colorList, "name");
            loadSelect("size" , json.sizeList , "name");
            loadSelect("status",json.statusList,"value");
            modelList = json.modelList || [];
            brandList = json.brandList || [];
            
        }
    }
}

function loadSelect(selectId, list, property) {
    const select = document.getElementById(selectId);

    select.innerHTML = `<option value="">Select</option>`;

    list.forEach(item => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = item[property];
        select.appendChild(option);
    });
}

function loadModels() {
    const brandId = document.getElementById("brand").value;
    const modelSelect = document.getElementById("model");

    modelSelect.innerHTML = `<option value="">Select</option>`;

    modelList
            .filter(item => String(item.brand.id) === String(brandId))
            .forEach(item => {
                const option = document.createElement("option");
                option.value = item.id;
                option.textContent = item.name;
                modelSelect.appendChild(option);
            });
}







//var modelList;
//async function loadProductData(){
//    const response  = await fetch("loadProductData");
//    if (response.ok){
//        const json = await response.json();
//        if (json.status){
//            loadSelect("brand" , json.brandList  , "name");
//            modelList = json.modelList;
//            loadSelect("pCategory" , json.categoryList , "name");
//        }
//    }
//}
//
//
//
//function loadSelect(selectId , list , property){
//    const select  = document.getElementById(selectId);
//    
//    list.forEach(item =>{
//       const option = document.createElement("option");
//       option.value = item.id;
//       option.innerHTML = item[property];
//       select.appendChild(option);
//    });
//}
//
//
//
//
//
//function loadModels(){
//    const  brandId = document.getElementById("brand").value;
//    const modelSelect = document.getElementById("modelL");
//    modelSelect.length =1 ;
//    
//      modelList.forEach(item =>{
//         if (item.brand.id == brandId){
//             const option = document.createElement("option");
//             option.value = item.id;
//             option.innerHTML = item.name;
//             modelSelect.appendChild(option);
//         } 
//      });
//}


function showNotify(message, type = "error") {
    let bar = document.getElementById("notifyBar");

    // create if not exists
    if (!bar) {
        bar = document.createElement("div");
        bar.id = "notifyBar";
        bar.className = "notify-bar";

        bar.innerHTML = `
      <div class="notify-inner">
        <div class="icon">⚠</div>
        <div>
          <div class="brand">OUTFIQUE</div>
          <div id="notifyMsg" class="notify-text"></div>
        </div>
        <div class="progress"></div>
      </div>
    `;

        document.body.appendChild(bar);
    }

    const msg = bar.querySelector("#notifyMsg");
    const icon = bar.querySelector(".icon");
    const progress = bar.querySelector(".progress");

    msg.innerText = message;

    bar.className = "notify-bar " + type + " show";

    if (type === "error")
        icon.innerText = "❌";
    if (type === "success")
        icon.innerText = "✔";
    if (type === "warning")
        icon.innerText = "⚠";

    // restart progress
    progress.style.animation = "none";
    progress.offsetHeight;
    progress.style.animation = "load 3s linear forwards";

    setTimeout(() => {
        bar.classList.add("hide");
    }, 2600);

    setTimeout(() => {
        bar.className = "notify-bar";
    }, 3200);
}
