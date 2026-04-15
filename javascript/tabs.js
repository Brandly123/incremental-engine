let shown = {
    "tab": undefined,
    "list": undefined,
    "active": []
};

const openTab = (main, thisElement, name) => {
    let sublist = document.getElementById(name + "List");
    let buttonClicked;
    
    if(shown.tab){
        shown.tab.style.display = "none";

        if(main && shown.list){
            shown.list.style.display = "none";
            for(let element of shown.active) element.setAttribute("active", null)
            shown.active = [];
        } else {
            shown.active[1].setAttribute("active", null)
            shown.active.pop()
        }
    }

    if(main && sublist){
        shown.list = sublist;

        sublist.style.display = settings.horizontalBar ? "flex" : "block"
        buttonClicked = sublist.querySelector("button").innerHTML.toLowerCase() + 2;
    }
    thisElement.setAttribute("active", true)
    shown.active.push(thisElement);
    
    if(thisElement.querySelector(".indicator"))
        thisElement.querySelector(".indicator").style.visibility = "hidden"

    if(main && sublist){
        sublist.querySelector("button").setAttribute("active", true)
        shown.active.push(sublist.querySelector("button"));
    }

    if(!buttonClicked) buttonClicked = name;
    shown.tab = document.getElementById(buttonClicked + "tab")

    let button = document.getElementById(buttonClicked + "tab");
    
    if(!button) console.error("couldn't find the", buttonClicked+"tab", "element")
    button.style.display = "block";
}

openTab(true, document.querySelector(".tablist button"), document.querySelector(".tablist button").innerHTML.toLowerCase())