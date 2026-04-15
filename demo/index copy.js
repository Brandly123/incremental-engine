createComponents({
    'points': {
        type: "p",
        wrapper: "topBar",
        display(){
            return `You have <strong>${format(player.quarks.points)}</strong> quark shards`
        },
        style: { "margin": "10px", }
    },
    "1": {
        wrapper: "prestige",
        display() { return `Reset your dust for<br><h2>${formatWhole(this.getResetGain())}</h2>quark shards<br>${format(player.points)}/${format(this.getNextAt())} dust`;  },
        tooltip() { return `Base requirement: ${format(this.req())}`; },

        req() {
            let req = new Decimal(10);
            if(player.subatomic.e1[1]) req = req.mul(new Decimal(0.1).add(player.quarks[1].div(12)).mul(new Decimal(1.8).pow(player.subatomic.e1[0].pow(1.3))).add(1).pow(player.quarks[1].sub(1).max(0)))
            else if(player.subatomic.e1[0].gt(0)) req = req.div(player.subatomic.e1[0].pow(3))
            return req;
        },
        getResetGain() {
            let gain = player.points.sub(this.req()).div(6).pow(0.7);
            if (gain.isNan() || gain.lt(0)) return new Decimal(0);
            return gain.mul(this.gainMultiplier()).floor().add(1);
        },
        getNextAt() {
            return this.getResetGain()
                .div(this.gainMultiplier()).pow(1/0.7).mul(6).add(this.req());
        },
        gainMultiplier() {
            let multi = components.quarks[3].effect()
            if(!player.subatomic.e1[1] && player.subatomic.e1[0].gt(0)){
                multi = multi.mul(player.subatomic.e1[0].pow(3))
            }
            return multi;
        },

        canClick(){ return player.points.gte(this.req()) },
        clicked(){
            if(!this.canClick()) return;
            player.quarks.points = player.quarks.points.add(this.getResetGain())
            player.quarks[1] = player.quarks[1].add(1)
            player.points = new Decimal(0);
        },

        style: { "padding": "10px", "width": "300px" }
    },
    "default": {
        location: "#quarkBuyables",
        group: "quarks",
        type: "button",
        style: { "padding": "10px", "maxWidth":"300px"},
        massClick: true,
    },
}) // Base Quark Components
createComponents({
    2: {
        wrapper: "quarks1",
        cost(x = player.quarks[this.id]) {
            let base = new Decimal(1.4)
            if(player.quarks.b11.gte(1)) base = base.sub(0.2);
            return base.pow(x).floor()
        },
        effect(x = player.quarks[this.id], p) {
            if(x.lte(0)) return new Decimal(0);

            let power = new Decimal(1.3);
            power = power.add(components.quarks[6].effect())
            if(p) power = power.add(p) //strange quark formula

            let mult = new Decimal(0.5)
            if(player.quarks.b13.gte(1)) mult = mult.mul(components.quarks.b13.effect())
            mult = mult.mul(components.quarks[4].effect());
            mult = mult.mul(components.subatomic[2].effect())

            return new Decimal(x).pow(power).add(1).mul(mult)
        },
        display() { return `<h2>${player.quarks[this.id]} Up Quarks</h2>Generates ${format(this.effect())} dust per second<br>Cost: ${formatWhole(this.cost())} quark shards` },
        buyMax() {
            let base = new Decimal(1.4)
            if(player.quarks.b11.gte(1)) base = base.sub(0.2);
            let purchases = player.quarks.points.add(1).log(base).ceil();

            player.quarks[this.id] = purchases
        },
    },
    3:  {
        wrapper: "quarks1",
        cost(x = player.quarks[this.id]) {
            let base = new Decimal(1.3)
            if(player.quarks.b12.gte(1)) base = base.sub(0.1);
            if(player.quarks.b23.gte(1)) base = base.sub(0.1);
            return base.pow(x).mul(2).floor()
        },
        effect(x = player.quarks[this.id], p) {
            let power = new Decimal(1.2);
            power = power.add(components.quarks[6].effect())
            if(player.quarks.b12.gte(1)) power = power.add(0.1)
            if(p) power = power.add(p) //strange quark formula

            let mult = new Decimal(1);
            mult = mult.mul(components.quarks[5].effect());
            //if(hasUpgrade("p", 13)) mult = mult.mul(5);

            if(player.quarks.b12.gte(1)) x = x.mul(1.25);
            return new Decimal(x).div(2).pow(power).mul(mult).add(1);
        },
        display() { return `<h2>${player.quarks[this.id]} Down Quarks</h2>Multiplies quark shard gain by ${format(this.effect())}<br>Cost: ${formatWhole(this.cost())} quark shards` },
        canClick() { return player.quarks.points.gte(this.cost()) },
        buyMax() {
            let base = new Decimal(1.3)
            if(player.quarks.b12.gte(1)) base = base.sub(0.1);
            if(player.quarks.b23.gte(1)) base = base.sub(0.1);
            let purchases = player.quarks.points.div(2).add(1).log(base).ceil();

            player.quarks[this.id] = purchases
        },
        unlocked() {
            return player.quarks["m1"]
        }
    },
    4: {
        wrapper: {
            id: "quarks2",
            class: ["row"]
        },
        cost(x = player.quarks[this.id]) {
            let base = new Decimal(1.8)
            return base.pow(x).mul(10).floor()
        },
        effect(x = player.quarks[this.id]) {
            return new Decimal(x).div(4).pow(0.6).mul(1).add(1);
        },
        display() { return `<h2>${player.quarks[this.id]} Top Quarks</h2>Multiplies Up Quarks effect by ${format(this.effect())}<br>Cost: ${formatWhole(this.cost())} quark shards` },
        buyMax() {
            let base = new Decimal(1.8)
            let purchases = player.quarks.points.div(10).add(1).log(base).ceil();

            player.quarks[this.id] = purchases
        },
        unlocked() {
            return player.quarks["m3"]
        }
    },
    5: {
        wrapper: "quarks2",
        cost(x = player.quarks[this.id]) {
            let base = new Decimal(1.85)
            return base.pow(x).mul(100).floor()
        },
        effect(x = player.quarks[this.id]) {
            return new Decimal(x).div(5).pow(0.8).mul(1).add(1);
        },
        display() { return `<h2>${player.quarks[this.id]} Bottom Quarks</h2>Multiplies Down Quarks effect by ${format(this.effect())}<br>Cost: ${formatWhole(this.cost())} quark shards` },
        buyMax() {
            let base = new Decimal(1.85)
            let purchases = player.quarks.points.div(100).add(1).log(base).ceil();

            player.quarks[this.id] = purchases
        },
        unlocked() {
            return player.quarks["b22"].gte(1)
        }
    },
    6: {
        wrapper: "quarks3",
        tooltip(){
            let power = format( this.effect(player.quarks[this.id].add(1)) - this.effect());
            return `+^${power}
            x${format(components.quarks[2].effect(undefined,power) / components.quarks[2].effect())} Up Q effect
            x${format(components.quarks[3].effect(undefined,power) / components.quarks[3].effect())} Down Q effect`
        },
        cost(x = player.quarks[this.id]) {
            let base = new Decimal(5)
            base = base.div(components.subatomic[4].effect());

            return base.pow(x.pow(1.3).add(1)).ceil()
        },
        effect(x = player.quarks[this.id]) {
            return new Decimal(x).div(3).pow(0.65).div(6);
        },
        display() { return `<h2>${player.quarks[this.id]} Charm Quarks</h2>Raises Up & Down Quarks effect power by +^${format(this.effect(),3)}<br>Cost: ${formatWhole(this.cost())} quark shards` },
        buyMax() {
            let base = new Decimal(5)
            base = base.div(components.subatomic[4].effect());
            
            let purchases = player.quarks.points.add(1).pow(1/1.3).log(base).floor();

            player.quarks[this.id] = purchases
        },
        unlocked() {
            return player.ach[3]
        }
    },
    "default": {
        location: "#quarkBuyables",
        group: "quarks",
        type: "button",
        style: { "padding": "10px", "maxWidth":"300px"},
        massClick: true,

        canClick() { return player.quarks.points.gte(this.cost()) },
        tooltip(){return "+" + format( this.effect(player.quarks[this.id].add(1)) - this.effect())},
        clicked() {
            if(!this.canClick()) return;

            if(player.subatomic.a2[1]){
                this.buyMax();
                return;
            }
            
            let spend = true;
            if(this.id < 4) {
                if(player.subatomic.a1[1]){
                    this.buyMax();
                    return;
                }
                if(player.quarks.b21.gte(1)) spend = false;
            } else {

            }

            if(spend) player.quarks.points = player.quarks.points.sub(this.cost())
            player.quarks[this.id] = player.quarks[this.id].add(1)
        },
        class(){
            let classes = [];
            if(!this.canClick()) classes.push("cant")
            return classes;
        }
    },
}) // Quarks

createComponents({
    "m1": {
        display: `<h3>Reach 25 dust</h3>Unlock a new quark type`,
        requirement(){return player.points.gte(25)},
    },
    "m2": {
        display: `<h3>Reach 55 dust</h3>Unlock some dust upgrades`,
        requirement(){return player.points.gte(55)},
        unlocked(){return player.quarks.m1},
    },
    "m3": {
        display: `<h3>Reach 700 dust</h3>Unlock top quarks`,
        requirement(){return player.points.gte(700)},
        unlocked(){return player.quarks.m1},
    },
    "default": {
        amount: false,
        overideAmount: true,

        location: "#quarkMilestones",
        group: "quarks",
        type: "button",
        tick() {
            if(this.requirement() && !player.quarks[this.id]) {
                player.quarks[this.id] = true;
                document.querySelector("button[name='milestones'] .indicator").style.visibility = "visible"
            }
        },
        style(){
            let styles = {"padding": "10px", "width": "400px"}
            if(player.quarks[this.id]) styles.backgroundColor = "rgba(93, 133, 219, 0.2)"

            return styles;
        }
    },
}) // Quark Milestones
createComponents({
    "b11": {
        tooltip: `1.4^x => 1.2^x`,
        display: `<h3>let's go up</h3>Reduce the cost scaling on Up Quarks<br><small>Cost: 60 dust</small>`,
        cost(){return new Decimal(60)},
        unlocked(){return player.quarks.m2}
    },
    "b12": {
        tooltip: `1.3^x => 1.2^x`,
        display: `<h3>..or down?</h3>Reduce the cost scaling on Down Quarks, and strengthen them<br><small>Cost: 60 dust</small>`,
        cost(){return new Decimal(60)},
        unlocked(){return player.quarks.m2}
    },
    "b13": {
        tooltip: `(log10(d)^1.35) + 1`,
        display() { return `<h3>basically this-synergy</h3>Strengthen Up Quarks based on dust<br>Currently: x${format(this.effect())} up quarks mult<br><small>Cost: 80 dust</small>`; },
        cost(){return new Decimal(80)},
        effect(){return player.points.add(1).log10().pow(1.35).add(1)},
        unlocked(){return player.quarks.m2}
    },
    "b21": {
        wrapper: "2",
        display: `<h3>strong quark shards</h3>Up and Down quarks no longer spend any Quark Shards<br><small>Cost: 2,500 dust</small>`,
        cost(){return new Decimal(2500)},
        unlocked(){return player.quarks.m3}
    },
    "b22": {
        wrapper: "2",
        display: `<h3>charge balancing</h3>Unlock a new type of Quark<br><small>Cost: 2500 dust</small>`,
        cost(){return new Decimal(2500)},
        unlocked(){return player.quarks.m3}
    },
    "b23": {
        wrapper: "2",
        tooltip: `.2^x => 1.1^x`,
        display: `<h3>i need my quark shards</h3>Reduce Down Quark cost scaling<br><small>Cost: 3500 dust</small>`,
        cost(){return new Decimal(3500)},
        unlocked(){return player.quarks.m3}
    },
    "default": {
        location: "#quarkUpgrades",
        group: "quarks",
        type: "button",
        clicked(){
            if(player.points.lt(this.cost())) return;
            if(player.quarks[this.id].gte(1)) return;

            player.quarks[this.id] = player.quarks[this.id].add(1);
            player.points = player.points.sub(this.cost());
        },
        overideAmount: true,
        
        style(){
            let styles = {"padding": "10px", "width": "260px", "fontSize": "0.7em"}
            if(player.quarks[this.id] && player.quarks[this.id].gt(0)) styles.backgroundColor = "rgba(108, 219, 93, 0.2)"

            return styles;
        }
    },
}) // Quark Upgrades

const subatomicReset = type => {
    let keep = [];
    if(player.subatomic.a1[0]) keep.push("b21")
    objectDataReset("quarks", keep)
}
createComponents({
    'p': {
        wrapper: "header",
        type: "p",
        display(){
            return `You have <strong>${format(player.subatomic.p)}</strong> protons`
        },
        style: {
            "margin": "10px",
        }
    },
    "1": {
        wrapper: "reset",
        getResetGain() {
            let gain = player.points.sub(6500).div(8000).pow(0.65);
            if (gain.isNan() || gain.lt(0)) return new Decimal(0);
            return gain.mul(this.gainMultiplier()).floor().add(1);
        },
        getNextAt() {
            return this.getResetGain()
            .div(this.gainMultiplier()).pow(1/0.65).mul(8000).add(6500);
        },
        gainMultiplier() { return new Decimal(1) },
        display() {
            return `Reset your dust for<br><h2>${formatWhole(this.getResetGain())}</h2>protons<br>${format(player.points)}/${format(this.getNextAt())} dust`;
        },
        canClick(){
            return player.points.gte(5500)
        },
        clicked(){
            if(!this.canClick()) return;

            player.subatomic.p = player.subatomic.p.add(this.getResetGain())
            subatomicReset("p")
        },
        style: { "padding": "10px", "width": "300px" }
    },
    "2": {
        wrapper: "p1",
        tooltip(){return "x" + format( this.effect(player.subatomic[this.id].add(1)) / this.effect())},
        cost(x = player.subatomic[this.id]) {
            return new Decimal(1.3).pow(x).add(x).floor()
        },
        effect(x = player.subatomic[this.id]) {
            if(x.eq(0)) return new Decimal(1)
            return new Decimal(1.5).pow(x.sub(1)).mul(2)
        },
        display() { return `<h2>Basic Boosters (${player.subatomic[this.id]}/${this.maxBuys()})</h2>Boosts up quarks by x${format(this.effect())}<br>Cost: ${formatWhole(this.cost())} protons` },
        canClick() { return player.subatomic.p.gte(this.cost()) },
        clicked() {
            if(!this.canClick()) return;
            if(player.subatomic[this.id].gte(this.maxBuys())) return;
            
            player.subatomic.p = player.subatomic.p.sub(this.cost())
            player.subatomic[this.id] = player.subatomic[this.id].add(1)
        },
        maxBuys() {
            return new Decimal(10)
        }
    },
    "3": {
        wrapper: "p1",
        tooltip(){return "x" + format( this.effect(player.subatomic[this.id].add(1)) / this.effect())},
        cost(x = player.subatomic[this.id]) {
            return new Decimal(1.5).pow(x).add(x).floor()
        },
        effect(x = player.subatomic[this.id]) {
            if(x.eq(0)) return new Decimal(1)
            return new Decimal(1.2).pow(x.sub(1)).mul(1.3)
        },
        display() { return `<h2>Advanced Boosters (${player.subatomic[this.id]}/${this.maxBuys()})</h2>Boosts dust gain by x${format(this.effect())}, ignoring softcaps<br>Cost: ${formatWhole(this.cost())} protons` },
        canClick() { return player.subatomic.p.gte(this.cost()) },
        clicked() {
            if(!this.canClick()) return;
            if(player.subatomic[this.id].gte(this.maxBuys())) return;
            
            player.subatomic.p = player.subatomic.p.sub(this.cost())
            player.subatomic[this.id] = player.subatomic[this.id].add(1)
        },
        maxBuys() {
            return new Decimal(10)
        },
        unlocked() {
            return player.subatomic[2].gte(1)
        }
    },
    "4": {
        wrapper: "p1",
        tooltip(){return "x" + format( this.effect(player.subatomic[this.id].add(1)) / this.effect(), 3)},
        cost(x = player.subatomic[this.id]) {
            return new Decimal(2).pow(x).floor()
        },
        effect(x = player.subatomic[this.id]) {
            return new Decimal(1.15).pow(x.pow(0.8))
        },
        display() { return `<h2>Charm Reductor (${player.subatomic[this.id]}/${this.maxBuys()})</h2>Reduces Charm Quark scaling by /${format(this.effect())}<br>Cost: ${formatWhole(this.cost())} protons` },
        canClick() { return player.subatomic.p.gte(this.cost()) },
        clicked() {
            if(!this.canClick()) return;
            if(player.subatomic[this.id].gte(this.maxBuys())) return;
            
            player.subatomic.p = player.subatomic.p.sub(this.cost())
            player.subatomic[this.id] = player.subatomic[this.id].add(1)
        },
        maxBuys() {
            return new Decimal(10)
        },
        unlocked() {
            return player.subatomic[3].gte(1)
        }
    },
    
    "default": {
        location: "#protons2tab",
        group: "subatomic",
        type: "button",
        style: { "padding": "10px" },
        massClick: true,
        class(){
            let classes = [];
            if(this.canClick && !this.canClick()) classes.push("cant")
            return classes;
        }
    },
}) // Protons

createComponents({
    "e0": {
        wrapper: "top",
        in(){
            let amt = [];
            if(player.subatomic.e1[1]) amt.push("e1")
            return amt;
        },
        display() {
            if(player.points.gte(10000) && this.in().length) return `<h2>Complete Electron Challenge</h2>`;
            return `<h2>Exit Electron Challenge</h2>`;
        },
        clicked(){
            if(player.subatomic.e1[1] && player.points.gte(10000)) {
                player.subatomic.e1[0] = player.subatomic.e1[0].add(1)
            }
            subatomicReset("e")
            player.subatomic.e1[1] = false;
        },
    },
    "e1": {
        display() {
            return `<h2>Sparse Quarking ${player.subatomic.e1[0].add(1)}/3</h2>${player.subatomic.e1[1]}`;
        },
        clicked(){
            if(player.subatomic.e1[0].gte(3)) return;
            subatomicReset("e")
            player.subatomic.e1[1] = !player.subatomic.e1[1]
        },
    },
    
    "default": {
        overideAmount: true,
        amount: [new Decimal(0), false],
        location: "#electrons2tab",
        group: "subatomic",
        type: "button",
        style: { "padding": "10px" },
    },
}) // Electons
createComponents({
    "a1": {
        name: "Quark Bulk I",
        description: "Up/Down Quarks may be Bulk Bought",
        tooltip: "Also, preserve the upgrade 'strong quark shards' on Proton/Electron resets",
        cost: new Decimal(1),
    },
    "a2": {
        name: "Quark Bulk II",
        description: "All Quarks may be Bulk Bought & cost nothing",
        cost: new Decimal(10),
    },
    
    "default": {
        overideAmount: true,
        amount: [false, false],
        location: "#auto",
        group: "subatomic",
        type: "button",
        style: { "padding": "10px" },
        clicked(){
            if(player.subatomic[this.id][0]){
                player.subatomic[this.id][1] = !player.subatomic[this.id][1]
            }
            if(player.subatomic.p.lt(this.cost)) return;

            player.subatomic[this.id][0] = true;
            player.subatomic[this.id][1] = true;
            player.subatomic.p = player.subatomic.p.sub(this.cost)
        },

        display() {
            return `<h2>${this.name}</h2>${this.description} ${player.subatomic[this.id][1]}<br>Costs ${this.cost} protons`;
        },
    },
}) // Automation

// Achievements
createComponents({
    "1": {
        wrapper: 1,

        tooltip: `Reach atleast /25 dust gain reduction`,
        name: "Big Slowdown",
        done(){ return getPointSoftcap(basePointGain()).gte(25); }
    },
    "2":  {
        wrapper: 1,

        tooltip: `Have 5 quark upgrades`,
        name: "Anew Layer?",
        done(){ return player.quarks.b21.gte(1) && player.quarks.b22.gte(1); }
    },
    "3": {
        wrapper: 1,

        tooltip: `Reset for protons for the first time`,
        name: "Dense protons",
        done(){ return player.subatomic.p.gte(1); }
    },
    "4": {
        wrapper: 1,

        tooltip: `Have two protons at once`,
        name: "Holding Power",
        done(){
            return player.subatomic.p.gte(2);
        }
    },
    "5": {
        wrapper: 1,

        tooltip: `Beat an electron challenge for the first time`,
        name: "winner!!",
        done(){ return player.subatomic.e1[0].gte(1) }
    },
    "default": {
        amount: false,
        overideAmount: true,

        location: "#achs",
        group: "ach",
        type: "button",
        display(){return `<h3>#${this.id}</h3>${this.name}`},
        style(){
            let styles = {
                "width": "80px",
                "height": "80px",
                "fontSize": "0.8em"
            }
            if(player.ach[this.id]) styles.backgroundColor = "green"
            return styles;
        },

        tick(){
            if(player.ach[this.id]) return;
            if(!this.done()) return;

            createPopup("<h3>Achievement got!</h3>" + this.name)
            player.ach[this.id] = true;
        }
    },
})