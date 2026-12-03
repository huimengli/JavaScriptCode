/**虚拟3D引擎核心文件(PseudoThreeD文件夹引擎)
 * 依赖:lt_code.js(同 item/ 下的其它模块,引擎空间为lt_code.PseudoThreeD,区分大小写,与 item/pseudoThreeD.js 分离)
 * 加载顺序:core.js -> math.js -> objects.js -> renderer.js
 * 引擎不修改 lt_code.js 与 item/pseudoThreeD.js,全部文件在此文件夹
 */

if (!lt_code.PseudoThreeD) {
    lt_code.PseudoThreeD = {};
}

/**算法信息*/
lt_code.PseudoThreeD.message = function () {
    var PTD = lt_code.PseudoThreeD;
    var message = `
虚拟3D引擎(文件夹引擎版,Canvas 2D软件渲染)
算法核心:
一.各元素先通过自身(缩放->欧拉旋转->位移)的变换链与父链组成,得到世界坐标;
二.世界坐标通过相机变换(逆)得到视坐标;
三.视坐标在深度衰减投影(k = 1 - z / DOF,或切换透视 k = DOF / (DOF + z))得到2D画坐标;
四.深度排序 painter 算法(z值大首先=首先绘制)后,Canvas 2D path/fill/stroke/arc 画.

//如何调用该引擎:
<script src="../../lt_code.js"></script>
<script src="core.js"></script>
<script src="math.js"></script>
<script src="objects.js"></script>
<script src="renderer.js"></script>
然后(见 demo.html 为完整例子):
lt_code.PseudoThreeD.init(800, 600);
var cube = new lt_code.PseudoThreeD.cubeTobject(100, 100, 100, 0, 0, 200);
setInterval(function () {
    cube.Tobject.setEulerAngle(new lt_code.PseudoThreeD.vector3(i++, i, 0));
    lt_code.PseudoThreeD.render();
}, 50);
`;
    console.log(message);
};

/**固定参数*/

/**景深(场景显示最大深度,引擎默认900)*/
lt_code.PseudoThreeD.DOF = 900;

/**坐标轴位置(默认正中间,原版伪3D默认leftBottom,改变为center)*/
lt_code.PseudoThreeD.AXISPOS = void 0;

/**场景数据最大值(深度超越此值即为Infinity)*/
lt_code.PseudoThreeD.MAXVALUE = 3000;

/**精度*/
lt_code.PseudoThreeD.ACCURACY = 5;

/**是否初始化*/
lt_code.PseudoThreeD.ISINIT = false;

/**投影类型:"linear"(1 - z / DOF,默认,同原伪3D思想) | "perspective"(DOF / (DOF + z))*/
lt_code.PseudoThreeD.PROJECTION = "linear";

/**背面剔除开关(painter算法无zBuffer,封闭凸体推荐true)*/
lt_code.PseudoThreeD.CULLBACKFACE = false;

/**默认参数*/
lt_code.PseudoThreeD.DEFAULT = {
    WIDTH: {
        POINT: 0.3,
        LINE: 0.3,
    },
    COLOR: {
        POINT: "red",
        LINE: "black",
        SURFACE: "#999",
    },
};

/**坐标轴位置*/
lt_code.PseudoThreeD.axisPos = {
    /**坐标左上角*/
    leftTop: 0,
    /**坐标上中间*/
    top: 1,
    /**坐标右上角*/
    rightTop: 2,
    /**坐标右中间*/
    rigth: 3,
    /**坐标右下角*/
    rightBottom: 4,
    /**坐标下中间*/
    bottom: 5,
    /**坐标左下角*/
    leftBottom: 6,
    /**坐标左中间*/
    left: 7,
    /**坐标正中间*/
    center: 8,
};

/**坐标轴位置->画坐标锚(3D原点投影到此画坐标)*/
lt_code.PseudoThreeD.axisCenter = function () {
    var PTD = lt_code.PseudoThreeD;
    var w = PTD.cas.width;
    var h = PTD.cas.height;
    switch (PTD.AXISPOS) {
        case PTD.axisPos.leftTop:
            return new PTD.vector2(0, 0);
        case PTD.axisPos.top:
            return new PTD.vector2(w / 2, 0);
        case PTD.axisPos.rightTop:
            return new PTD.vector2(w, 0);
        case PTD.axisPos.rigth:
            return new PTD.vector2(w, h / 2);
        case PTD.axisPos.rightBottom:
            return new PTD.vector2(w, h);
        case PTD.axisPos.bottom:
            return new PTD.vector2(w / 2, h);
        case PTD.axisPos.leftBottom:
            return new PTD.vector2(0, h);
        case PTD.axisPos.left:
            return new PTD.vector2(0, h / 2);
        case PTD.axisPos.center:
            return new PTD.vector2(w / 2, h / 2);
        default:
            PTD.AXISPOS = PTD.axisPos.center;
            return PTD.axisCenter();
    }
};

/**获取数字精度*/
lt_code.PseudoThreeD.getAccuracy = function (num, ACC) {
    var PTD = lt_code.PseudoThreeD;
    ACC = ACC == null ? PTD.ACCURACY : ACC;
    var exp = Math.pow(10, ACC);
    num = num * exp;
    num = Math.floor(num);
    return num / exp;
};

/**uuid生成(时间+计数+随机,无需md5/SHA256,计数确保唯一)*/
lt_code.PseudoThreeD._newUUIDSeq = 0;
lt_code.PseudoThreeD.newUUID = function (input) {
    var PTD = lt_code.PseudoThreeD;
    PTD._newUUIDSeq = PTD._newUUIDSeq + 1;
    var t = new Date().getTime();
    var rnd = Math.floor(Math.random() * 1000000).toString(36);
    return "u" + t.toString(36) + "-" + PTD._newUUIDSeq.toString(36) + "-" + (input ? String(input).length.toString(36) : "0") + "-" + rnd;
};

/**初始化引擎(需调用,render()时自动调用此)
 * @param {number} w 画宽度
 * @param {number} h 画高度
 * @param {HTMLElement} df 画父节点
 * @param {number} dof 景深
 */
lt_code.PseudoThreeD.init = function (w, h, df, dof) {
    var PTD = lt_code.PseudoThreeD;
    w = w == null ? lt_code.variable.width : w;
    h = h == null ? lt_code.variable.height : h;
    df = df == null ? document.body : df;
    PTD.DOF = dof == null ? 900 : dof;
    PTD.cas = lt_code.newDom("canvas", {
        width: w,
        height: h,
        class: "PseudoThreeDEngine",
        id: "PseudoThreeDEngine",
    });
    PTD.ctx = lt_code.getCtx(PTD.cas);
    PTD.domFather = df;
    lt_code.addChild(PTD.cas, PTD.domFather);
    /**场景registry*/
    PTD.objects = {};
    /**独立线registry(元素内object时仅element.lines时,避免重复注册->重复画)*/
    PTD.lines = {};
    /**独立面registry*/
    PTD.surface = {};
    /**相机(自身变换chain,同Tobject时)*/
    PTD.camera = {
        transform: {
            position: PTD.vector3.None(),
            eulerAngle: PTD.vector3.None(),
            scale: PTD.vector3.One(),
            parent: null,
            child: [],
        },
    };
    PTD.ISINIT = true;
};

/**清除画*/
lt_code.PseudoThreeD.clear = function (x, y, w, h) {
    var PTD = lt_code.PseudoThreeD;
    x = x == null ? 0 : x;
    y = y == null ? 0 : y;
    w = w == null ? PTD.cas.width : w;
    h = h == null ? PTD.cas.height : h;
    PTD.ctx.clearRect(x, y, w, h);
};

/**切换投影
 * @param {string} mode "linear"|"perspective"
 */
lt_code.PseudoThreeD.setProjection = function (mode) {
    var PTD = lt_code.PseudoThreeD;
    if (mode === "linear" || mode === "perspective") {
        PTD.PROJECTION = mode;
    } else {
        console.trace("引擎投影没有此mode!");
    }
};

/**坐标轴位置设置
 * @param {number} axisPosEnum 见 axisPos 枚举
 */
lt_code.PseudoThreeD.setAxisPos = function (axisPosEnum) {
    lt_code.PseudoThreeD.AXISPOS = axisPosEnum;
};

/**背面剔除开关设置
 * @param {boolean} flag
 */
lt_code.PseudoThreeD.setCullBackface = function (flag) {
    lt_code.PseudoThreeD.CULLBACKFACE = flag === true;
};

/**渲染部分见 renderer.js;即时画见 renderer.js 时 drawPoint/drawLine*/

