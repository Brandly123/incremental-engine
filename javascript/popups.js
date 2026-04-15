const popupBox = document.getElementById("popupbox");
const createPopup = (text, t = 2000) => {
    let popup = document.createElement("div")
    popup.innerHTML = text;
    popupBox.appendChild(popup)

    setTimeout(function(){
        popup.style.opacity = 1;
        setTimeout(function(){
            popup.style.opacity = 0;
            setTimeout(function(){
                popup.remove()
            },400)
        }, t)
    }, 100)
}