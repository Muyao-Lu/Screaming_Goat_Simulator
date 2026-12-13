const tooltip = document.querySelector("#tooltip");

export function activateTooltip(text, clickDismiss=false){
    tooltip.classList.add("active");
    tooltip.classList.remove("inactive");
    tooltip.querySelector("div").innerHTML = text;
    if (clickDismiss){
        document.querySelector("body").addEventListener("click", deactivateTooltip);
    }
}

export function deactivateTooltip(){
    tooltip.classList.remove("active");
    tooltip.classList.add("inactive");
}