oS.Init({
    PicArr: function() {
        a = "images/interface/";
        return [ShadowPNG, a + "TA.png", a + "TAUI1.png", a + "TAUIPLAY.png", a + "TAWIN.png", a + "TA101.png"]
    }(),
    LevelName: "The Evergreen Tower",
    LevelEName: 150,
    ShowScroll: 1,
    LoadMusic: "plantsgarden",
    StartGameMusic: "plantsgarden",
    AudioArr: ["plantsgarden", "pvzs"],
    backgroundImage: "images/interface/TA.png",
    LoadAccess: function(a) {
        NewImg("imgSF", "images/interface/TAUI1.png", "left:740px;top:360px", EDAll, {
            onclick: function() {
                SelectModal(0)
                SetBlock($('dSurface'),$('iSurfaceBackground'));
            }
        });
        NewImg("imgSF", "images/interface/TAUIPLAY.png", "left:380px;top:300px", EDAll, {
            onclick: function() {
                SelectModal(151)
            }
        });
        
        NewEle("jumpBoxContainer", "div", "position:absolute;left:380px;top:450px;width:220px;background-color:rgba(0,0,0,0.6);border-radius:5px;padding:8px;", {}, EDAll);
        
        NewEle("jumpControls", "div", "display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;", {}, $("jumpBoxContainer"));
        
        NewEle("labelInputGroup", "div", "display:flex;align-items:center;", {}, $("jumpControls"));

        NewEle("jumpBoxLabel", "span", "color:#FFF;font-size:15px;margin-right:5px;white-space:nowrap;", {innerHTML: "Jump to Level:"}, $("labelInputGroup")); 
        NewEle("jumpLevelInput", "input", "width:45px;height:25px;border:2px solid #7B7;font-size:14px;text-align:center;border-radius:3px;", {
            type: "number",
            min: "1",
            max: "100",
            value: "1"
        }, $("labelInputGroup"));
        
        NewEle("jumpButton", "button", "width:50px;height:29px;background-color:#7B7;border:none;border-radius:3px;color:white;font-weight:bold;cursor:pointer;white-space:nowrap;font-size:20px;", {
            innerHTML: "Go!",
            onclick: function() {
                var levelNum = parseInt($("jumpLevelInput").value);
                if (levelNum >= 1 && levelNum <= 100) {
                    var modalNum = levelNum + 150; // 关卡1对应SelectModal(151)
                    SelectModal(modalNum);
                } else {
                    alert("Please enter a level number between 1 and 100.");
                }
            }
        }, $("jumpControls"));
        
        NewEle("jumpDescription", "div", "color:#DFD;font-size:15px;line-height:1.2;text-align:center;", {
            innerHTML: "Enter a number from 1 to 100 to quickly jump to a specific level."
        }, $("jumpBoxContainer"));
        
        
        NewImg("imgSF", "images/interface/TA101.png", "left:790px;top:20px", EDAll, {
            onclick: function() {
                SelectModal(252)
            }
        });
    }
});