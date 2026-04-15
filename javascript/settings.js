let loadStage = 0;
let settings = {
    horizontalBar: false
};

toggleHorizontalBar = function(){
    let tabdiv = document.querySelector(".tablist")
    if(settings.horizontalBar){
        document.querySelector("div").classList.replace('col', 'row')
        tabdiv.classList.replace('row', 'col')

        for(let element of tabdiv.querySelectorAll(".tablist2")) element.classList.remove("col")
        tabdiv.style.width = null;

    } else {
        document.querySelector("div").classList.replace('row', 'col')
        tabdiv.classList.replace('col', 'row')

        for(let element of tabdiv.querySelectorAll(".tablist2")) element.classList.add("col")
        tabdiv.style.width = window.innerWidth - 25 + "px"
    }
    settings.horizontalBar = !settings.horizontalBar;
}

const hardReset = function(){
    if(!confirm("are you sure? this will reset everything")) return;
    
    localStorage.removeItem("save");
setTimeout(function(){window.location.reload()},33)
}