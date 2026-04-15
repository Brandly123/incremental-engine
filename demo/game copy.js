let delta;
let player = {
    points: new Decimal(10),
};
let components = {
    "quarks": {

    },
    "ach": {
        
    }
};
let c = []

const parseParameter = function(param){
    if(typeof param !== "function") return param;
}
const createComp = function(data){
    if(!data.location || !document.querySelector(data.location)) throw "createComponent() requires a 'location' parameter"
    if(!data.id) throw "createComponent() requires a 'id' parameter"

    // autofill important data
    if(!data.group) data.group = data.location;
    if(!data.type) data.type = "p";
    if(data.amount == undefined) data.amount = new Decimal(0);

    if(!components[data.group]) components[data.group] = {}
    if(!player[data.group]) player[data.group] = {}

    let element = document.createElement(data.type);
    element.innerHTML = parseParameter(data.display) || "";
    
    
    if(data.class && parseParameter(data.class)) {
        element.classList = [];
        for(let className of parseParameter(data.class))
            element.classList.add(className)
    }

    if(data.style) {
        element.style = {}
        for(let key in parseParameter(data.style)) element.style[key] = parseParameter(data.style)[key];
    }

    data.defaultAmount = data.amount

    components[data.group][data.id] = data;
    player[data.group][data.id] = data.amount;

    // register clicks
    if(data.clicked){
        let delay = 0;
        let interval;
        let holding;
        element.addEventListener("mousedown", () => {
            delay = 10;
            holding = true;
            if(data.massClick) interval = setInterval(() => {
                if(!holding) clearInterval(interval);
                if(delay) delay --;
                else {
                    if(!data.overideAmount) data.amount = data.amount.add(1);
                    data.clicked(true);
                }
            }, 33)
            if(!data.overideAmount) data.amount = data.amount.add(1);
            data.clicked(false);
        })
        document.addEventListener("mouseup", () => {
            holding = false;
            if(interval) clearInterval(interval);
        })
    }
    if(data.tooltip) element.setAttribute("tooltip", parseParameter(data.tooltip));

    if(!data.element) data.element = element;

    if(data.overideAdding) return element;
    else {
        if(data.wrapper){
            let wrapperElement = document.getElementById(data.wrapper)
            if(!wrapperElement){
                wrapperElement = document.createElement("div")
                
                if(typeof data.wrapper == 'object'){
                    wrapperElement.setAttribute('id', data.wrapper.id)
                    if(data.wrapper.style) wrapperElement.style = data.wrapper.style
                    if(data.wrapper.class) wrapperElement.classList = data.wrapper.class
                } else {
                    wrapperElement.setAttribute('id', data.wrapper)
                }
                if(!data.overwriteWrapperFlex){
                    wrapperElement.classList.add("row")
                }
                document.querySelector(data.location).append(wrapperElement);
            }

            wrapperElement.append(element);
        } else {
            document.querySelector(data.location).append(element);
        }
    }
}
const createComponent = function(data){
    c.push(data);
}
const createComponents = function(data){
    if(!data.default) throw "createComponents() requires a 'default' key. You may be looking for createComponent()"

    for(let key in data){
        if(key == "default") continue;

        let componentData = data[key];
        if(!componentData.id) componentData.id = key;

        createComponent({...data.default, ...componentData})
    }
}
const objectDataReset = function(obj, keep = [], resetPoints=true){
    if(resetPoints) player.points = new Decimal(10);

    for(let key in player[obj]){
        if(keep.includes(parseInt(key) || key)) continue;

        player[obj][key] = components[obj][key].defaultAmount
    }
}

function pointGain(){
    let pointGain = basePointGain();
    pointGain = pointGain.div(getPointSoftcap(pointGain))

    pointGain = pointGain.mul(components.subatomic[3].effect());

    return pointGain;
}

function basePointGain(){
    let gain = new Decimal(0);
    gain = gain.add(components.quarks[2].effect());
    return gain;
}
function getPointSoftcap(gain){
	if(gain.lte(0)) return new Decimal(1);

    let power = gain.add(1).log10().add(0.5).max(1).min(10)

	let softcap = new Decimal(1.5).add(power.sub(1).div(3)).pow(player.points.sub(10).div(gain).max(0).pow(power));
    if(softcap.isNan()) return new Decimal(1);
    return softcap.max(1);
}
function tick(delta){

}
const updateComponentStyles = () =>{
    
}

let prevTimestamp = Date.now();
let gameInterval = setInterval(() => {
    if(loadStage !== 1) return;

    for(let component of c){
        createComp(component)
    }

    setInterval(function(){
        delta = (Date.now() - prevTimestamp)/1000;


        prevTimestamp = Date.now();

        let income = pointGain();
        player.points = player.points.add(income.mul(delta));
        tick(delta);

        for(let i in components){
            for(let j in components[i]){
                let data = components[i][j]
                if(data.overideUpdate) continue;

                if(typeof data.style == "function"){
                    data.element.style = {}
                    for(let key in data.style()) data.element.style[key] = data.style()[key];
                }
                
                if(typeof data.class == "function"){  
                    data.element.classList = {};
                    for(let className of data.class())
                        data.element.classList.add(className)
                }

                if(typeof data.unlocked == "function") data.element.style.display = data.unlocked() ? "inline-block" : "none"
                if(typeof data.tick == "function") data.tick(delta)

                if(typeof data.display == "function") data.element.innerHTML = data.display();
                if(typeof data.tooltip == "function") data.element.setAttribute("tooltip", data.tooltip());
            }
        }

        document.getElementById("points").innerHTML = `You have <span class="big">${format(player.points)}</span> dust <span class='small'>(+${format(income)}/s)`;
        let softcap = getPointSoftcap(basePointGain());
        if(softcap.gt(1)) {
            document.getElementById("softcap").innerHTML = `Growth rate reduced by <span class="big">/${format(softcap)}</span>`;
            document.getElementById("softcap").style.opacity = 1;
        }
        else document.getElementById("softcap").style.opacity = 0;

        if(loadStage == 1) loadStage = 2;
    }, 33)
    clearInterval(gameInterval);
},33);