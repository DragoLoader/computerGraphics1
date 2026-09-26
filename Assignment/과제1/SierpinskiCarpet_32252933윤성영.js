"use strict";

var canvas;
var gl;

var points = [];
var numTimesToSubdivide = 0;
var bufferId;

var SelectColor = "red";
var Getcolor = [1.0, 0.0, 0.0, 1.0];
var uColor; // 추가

function init()
{
    canvas = document.getElementById( "gl-canvas" );
    
    gl = WebGLUtils.setupWebGL( canvas );
    if ( !gl ) { alert( "WebGL isn't available" ); }
    
    gl.viewport( 0, 0, canvas.width, canvas.height );
    gl.clearColor( 1.0, 1.0, 1.0, 1.0 );
    
    var program = initShaders( gl, "vertex-shader", "fragment-shader" );
    gl.useProgram( program );

    uColor = gl.getUniformLocation( program, "uColor" );

    bufferId = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, bufferId );
    gl.bufferData( gl.ARRAY_BUFFER, 8 * 6* Math.pow(8, 5), gl.STATIC_DRAW );
    
    var vPosition = gl.getAttribLocation( program, "vPosition" );
    gl.vertexAttribPointer( vPosition, 2, gl.FLOAT, false, 0, 0 );
    gl.enableVertexAttribArray( vPosition );
    
    document.getElementById("colorSelect").onchange = function(event) {
        SelectColor = event.target.value;
        console.log("선택된 색상:", event.target.value);
        render();
    };
    document.getElementById("slider").onchange = function(event) {
        numTimesToSubdivide = event.target.value;
        render();
    };

    render();
}

function triangle( a, b, c, d)
{
    points.push( a, b, c, b, c, d);
}

function divideTriangle( a, b, c, d, count )
{
    if ( count == 0 ) {
        triangle( a, b, c, d);
    }
    else {
        var ab1 = mix( a, b, 1 / 3 );
        var ab2 = mix( a, b, 2 / 3 );
        var ac1 = mix( a, c, 1 / 3 );
        var ac2 = mix( a, c, 2 / 3 );        
        var cd1 = mix( c, d, 1 / 3 );
        var cd2 = mix( c, d, 2 / 3 );
        var bd1 = mix( b, d, 1 / 3 );
        var bd2 = mix( b, d, 2 / 3 );
        var ac1bd11 = mix( ac1, bd1, 1 / 3 );
        var ac1bd12 = mix( ac1, bd1, 2 / 3 );
        var ac2bd21 = mix( ac2, bd2, 1 / 3 );
        var ac2bd22 = mix( ac2, bd2, 2 / 3 );


        --count;

        divideTriangle( a, ab1, ac1, ac1bd11, count );
        divideTriangle(ab1,ab2,ac1bd11,ac1bd12, count);
        divideTriangle(ab2,b,ac1bd12,bd1,count);
        divideTriangle(ac1,ac1bd11,ac2,ac2bd21, count);
        divideTriangle(ac1bd12,bd1,ac2bd22,bd2, count);
        divideTriangle(ac2,ac2bd21,c,cd1,count);
        divideTriangle(ac2bd21,ac2bd22,cd1,cd2,count);
        divideTriangle(ac2bd22,bd2,cd2,d, count);
    }
}

function colorSwap(whatcolor){
    if (whatcolor == "red")
        Getcolor = [1.0, 0.0, 0.0, 1.0];
    else if(whatcolor == "blue")
        Getcolor = [0.0, 0.0, 1.0, 1.0];
    else if(whatcolor == "yellow")
        Getcolor = [1.0, 1.0, 0.0, 1.0];
    else if(whatcolor == "green")
        Getcolor = [0.0, 1.0, 0.0, 1.0];
    else if(whatcolor == "pink")
        Getcolor = [1.0, 0.75, 0.8, 1.0];
}

window.onload = init;

function render()
{
    var vertices = [
        vec2( -1, 1 ),
        vec2(  1,  1 ),
        vec2(  -1, -1 ),
        vec2(  1, -1 )
    ];
    points = [];

    colorSwap(SelectColor);

    gl.uniform4fv( uColor, Getcolor );

    divideTriangle( vertices[0], vertices[1], vertices[2],vertices[3], numTimesToSubdivide );

    gl.bindBuffer( gl.ARRAY_BUFFER, bufferId );
    gl.bufferSubData( gl.ARRAY_BUFFER, 0, flatten(points) );
    gl.clear( gl.COLOR_BUFFER_BIT );
    gl.drawArrays( gl.TRIANGLES, 0, points.length );
    points = [];
}