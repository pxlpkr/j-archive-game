HTMLElement.prototype.with = function (callback) {
    callback(this);
}

global = {
    data: null,
    last_score: 0
};

MenuScreen = {
    loadGame: () => {
        document.createElement("input").with((me) => {
            me.type = "file";
            me.addEventListener("change", (event) => {
                const reader = new FileReader();
                reader.onload = ev => {
                    if (typeof ev.target.result == "string") {
                        MenuScreen.hide();
                        GameScreen.show();
                        global.data = JSON.parse(ev.target.result);
                        GameScreen.loadData(global.data["jeopardy"]);
                    }
                };
                reader.readAsText(event.target.files[0]);
            });
            me.click();
        });
    },
    navigateToEditor: () => {},
    hide: () => {document.getElementById("screen-menu").style.display = "none"}
}

GameScreen = {
    loadData: (data) => {
        let category_count = data["categories"][0]["questions"].length;
        document.createElement("table").with((me) => {
            me.id = "game-board";
            me.classList.add("flood");
            me.style.height = "90%";
            document.createElement("tr").with((row) => {
                for (const category of data["categories"]) {
                    document.createElement("td").with((cell) => {
                        cell.classList.add("-generic-cell");
                        cell.style.backgroundColor = "var(--stronger-layered-color)";
                        document.createElement("td").with((categoryName) => {
                            categoryName.classList.add("fb-vert", "flood");
                            categoryName.style.overflow = "scroll";
                            categoryName.style.fontSize = "18px";
                            
                            cell.appendChild(categoryName);
                            
                            document.createElement("img").with((img) => {
                                img.src = "https://cdn0.iconfinder.com/data/icons/glyph-set-two/32/glyph-set-two-18-512.png";
                                img.classList.add("corner-img-button");
                                img.addEventListener("click", () => {
                                    if (categoryName.textContent === "") {
                                        categoryName.textContent = category["name"];
                                    } else {
                                        categoryName.textContent = "";
                                    }
                                });
                                cell.appendChild(img);
                            });
                        });
                        row.appendChild(cell);
                    });
                }
                me.appendChild(row);
            });
            for (let i = 0; i < category_count; i++) {
                document.createElement("tr").with((row) => {
                    for (const category of data["categories"]) {
                        document.createElement("td").with((cell) => {
                            let clue_score = data["base_value"] + data["value_increment"] * i;
                            cell.classList.add("-generic-cell", "clue-cell");
                            cell.style.height = `${100 / (1 + category_count)}%`;
                            cell.textContent = clue_score;
                            cell.addEventListener("click", () => {
                                global.popoutContext = [category["questions"][i]["answer"], category["questions"][i]["question"]]
                                if (category["questions"][i]["daily_double"] !== undefined &&
                                    category["questions"][i]["daily_double"]) {
                                    global.popoutContext.push("DAILY DOUBLE");
                                }
                                cell.classList.add("depressed-cell");
                                global.last_score = clue_score;
                                me.style.display = "none";
                                document.getElementById("clue-category").textContent = `${category["name"]} - ${clue_score}`;
                                document.getElementById("clue-container").style.display = "flex";
                                document.getElementById("clue-display").textContent = global.popoutContext.pop();
                            });
                            row.appendChild(cell);
                        });
                    }
                    me.appendChild(row);
                });
            }
            document.getElementById("screen-game").with((game) => {
                game.insertBefore(me, game.firstChild);
            });
        })
    },
    show: () => {document.getElementById("screen-game").style.display = "flex"},
    createPlayerCard: () => {
        document.createElement("div").with((me) => {
            me.classList.add("fb-vert", "-generic-cell");
            me.style.margin = "0 4px";
            me.style.height = "90%";
            me.style.aspectRatio = "1.7";

            document.createElement("input").with((name) => {
                name.classList.add("-generic-input", "player-card-input");
                name.placeholder = "Name";
                me.appendChild(name);
            });

            document.createElement("div").with((scoreWidget) => {
                scoreWidget.classList.add("fb-horiz", "player-card-input");

                document.createElement("input").with((score) => {
                    score.classList.add("-generic-input", "flood");
                    score.value = 0;

                    document.createElement("button").with((addScore) => {
                        addScore.classList.add("cursor-ptr", "-generic-input", "player-card-button");
                        addScore.textContent = "+";
                        addScore.addEventListener("click", () => {
                            score.value = parseInt(score.value) + global.last_score;
                        });
                        scoreWidget.appendChild(addScore);
                    });

                    scoreWidget.appendChild(score);

                    document.createElement("button").with((subScore) => {
                        subScore.classList.add("cursor-ptr", "-generic-input", "player-card-button");
                        subScore.textContent = "-";
                        subScore.addEventListener("click", () => {
                            score.value = parseInt(score.value) - global.last_score;
                        });
                        scoreWidget.appendChild(subScore);
                    });
                });
                
                me.appendChild(scoreWidget);
            });

            document.createElement("img").with((img) => {
                img.src = "https://assets.streamlinehq.com/image/private/w_300,h_300,ar_1/f_auto/v1/icons/essentional-ui/trash-bin-trash-630aimgypjre5dbnj255cm.png/trash-bin-trash-7dhj5ztjhcqdc7wk7y1b2h.png?_a=DATAg1AAZAA0";
                img.classList.add("corner-img-button");
                img.addEventListener("click", () => {
                    me.remove();
                });
                me.appendChild(img);
            });
            
            document.getElementById("player-cards").with((stand) => {
                stand.insertBefore(me, stand.children[stand.children.length - 1]);
            });
        });
    },
    shufflePlayers: () => {
        document.getElementById("player-cards").with((stand) => {
            let children = Array.from(stand.children).slice(0, stand.children.length - 1);
            let output = new Array(children.length); 
            for (let i = 0; i < output.length; i++) {
                let target = children[Math.floor(Math.random() * children.length)];
                output[i] = target;
                stand.removeChild(target);
                children = children.filter((item) => item !== target);
            }
            for (const child of output) {
                stand.insertBefore(child, stand.children[stand.children.length - 1]);
            }
        });
    },
    showClue: () => {
        if (global.popoutContext.length === 0) {
            document.getElementById("clue-container").style.display = "none";
            document.getElementById("game-board").style.display = "table";
        }
        document.getElementById("clue-display").textContent = global.popoutContext.pop();
    }
}