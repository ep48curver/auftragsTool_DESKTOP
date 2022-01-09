//window.$ = window.jQuery = require('../../js/jquery.min.js');
window.$ = window.jQuery = require('../../js/jquery-1.12.4.min.js');
var jquery_ui = require('../../js/jquery-ui.js');

console.log('init offertWindow...');

const {ipcRenderer} = require('electron')

var app = require('electron').remote; 
var dialog = app.dialog;
var fs = require('fs');

const path = require('path');  
// Importing BrowserWindow from Main
const BrowserWindow = app.BrowserWindow;

require('../../js/menu')
require('../../js/ipc')
require('../objects/offert');
require('../../js/modules/dateFunctions')
var async_DBMODULE = require('../../js/modules/db/async_db.js'); 

var connectToDB = require('../../js/modules/db/db');
const { GridStack } = require('gridstack');
var db = connectToDB();

var dragged_element
var offsetX
var offsetY

var v_screenX
var v_screenY

ipcRenderer.on('fill-offert-zuschnitt-window', (event, arg) => 
{    
    //drawBoard(arg)
})

function allowDrop(ev) 
{
    // console.log('allowDrop')

    // console.log('ev.X: ' + ev.x)
    // console.log('ev.Y: ' + ev.y)

    // console.log('ev.screenX: ' + ev.screenX)
    // console.log('ev.screenY: ' + ev.screenY)    

    v_screenX = ev.screenX
    v_screenY = ev.screenY

    ev.preventDefault();
}
  
function drag(ev) 
{
    console.log('drag')

    dragged_element = ev.currentTarget
    offsetX = ev.offsetX
    offsetY = ev.offsetY

    ev.dataTransfer.setData("target", ev.currentTarget);
}
  
function drop(ev) 
{
    console.log('-------------- DROP ')

    var clName = dragged_element.className

    orig_left = $('.'+clName).css('left')
    orig_top = $('.'+clName).css('top')
    console.log('ORIG_LEFT: ' + orig_left)
    console.log('ORIG_TOP: ' + orig_top)

    ev.preventDefault();

    var x = ev.offsetX
    var y = ev.offsetY

    var clientX = ev.clientX
    var clientY = ev.clientY

    var pageX = ev.pageX
    var pageY = ev.pageY

    console.log('Page X: ' + pageX)
    console.log('Page Y: ' + pageY)    

    // alert("x: " + x)
    // alert("y: " + y)

    console.log('x: ' + x)
    console.log('y: ' + y)    

    console.log('offsetX: ' + offsetX)
    console.log('offsetY: ' + offsetY)    


    var new_y = 0
    var new_x = 0

    new_y = parseInt(orig_top) + (y - offsetY) 
    console.log('new_y1 ' + new_y)

    //if (y != parseInt(orig_top))
    {
        if (y >= offsetY)
        {
            if (y > new_y)
            {
                new_y = (offsetY - y) 
                console.log('new_y2 ' + new_y)

                if (new_y < 0)
                {
                    new_y = new_y * (-1)
                    console.log('new_y3 ' + new_y)
                }
                else
                {
                    if (new_y == 0)
                    {
                        new_y = parseInt(orig_top)
                        console.log('new_y4 ' + new_y)
                    }
                    else
                    {            
                        new_y = parseInt(orig_top) - new_y      
                        console.log('new_y5 ' + new_y)      
                    }
                }
                console.log('-------------------------------------------Y !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!')
            }
            else
            {
                console.log('----------------------------------------Y 2 FALSCH IF!!!!')
                new_y = parseInt(orig_top) + (y - offsetY) 
                console.log('new_y6 ' + new_y) 
            }
        
        }
        else
        {
            if (y < new_y)
            {
                console.log('----------------------------------------Y 2 FALSCH')
                new_y = parseInt(orig_top) - y
                console.log('new_y7 ' + new_y)   
            }        
            else
            {
                console.log('----------------------------------------------Y 1 FALSCH')
                new_y = parseInt(orig_top) + (y - offsetY) 
                console.log('new_y8 ' + new_y)                   
            }


        }
    }

    //if ((new_x != orig_left))
    {
        new_x = parseInt(orig_left) + (x - offsetX)    
        console.log('new_x1: ' + new_x)

        if (x >= offsetX)
        {
                if (x > new_x)
                {
                    new_x = (offsetX - x)
                    console.log('new_x2: ' + new_x)
    
                    if (new_x < 0)
                    {
                        //new_x = new_x * (-1)
                        new_x = parseInt(orig_left) + (x - offsetX)   
                        console.log('new_x3: ' + new_x)
                    }
                    else
                    {
                        if (new_x == 0)
                        {
                            new_x = parseInt(orig_left)
                            console.log('new_x4: ' + new_x)
                        }
                        else
                        {
                            new_x = parseInt(orig_left) - new_x
                            console.log('new_x5: ' + new_x)
                        }
                    }           
                    
                    console.log('-------------------------------------------X !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!')
                }
                else
                {
                    console.log('-------------------------------------------X 2 FALSCH IF!!!!!!!!!!!!')
                    new_x = x
                }
        }
        else
        {
            if (x < new_x)
            {
                console.log('-------------------------------------------X 2 FALSCH')
                new_x = parseInt(orig_left)
                console.log('new_x6: ' + new_x)
            }
            else
            {    
                console.log('---------------------------------------------X 1 FALSCH')            
                new_x = parseInt(orig_left) + (x - offsetX)   
                console.log('new_x7: ' + new_x)
            }
            
        }        

    }

    if (new_y < 0 || new_y > (700 - parseInt(dragged_element.offsetHeight)))
    {
        if (new_y < 0)
        {
            new_y = 0
        }
        else
        {
            console.log('FEHLER NEW_Y > (700 - clientY) || < 0')
            // new_y = (700 - parseInt(dragged_element.offsetHeight))
            new_y = y - parseInt(offsetY)
            console.log('new_y10: ' + new_y)
        }
    }

    if (new_x < 0 || new_x > (390 - parseInt(dragged_element.offsetWidth)))
    {
        if (new_x < 0)
        {
            new_x = 0
        }
        else
        {
            console.log('FEHLER NEW_X > (390 - clientX) || < 0')
            //new_x = (390 - parseInt(dragged_element.offsetWidth))
            new_x = x - parseInt(offsetX)
            console.log('new_x10: ' + new_y)            
        }
    }


    console.log('-------------new_x LEFT: ' + new_x)
    console.log('-------------new_y TOP: ' + new_y)

            
    if (orig_left != new_x && orig_top != new_y)
    {
        $('.'+clName).css('left',new_x +'px')    
        $('.'+clName).css('top',new_y +'px')
    }
    else
    {
        console.log('KEINE ÄNDERUNG!!!')
    }





    
    
}


function drawBoard(off_uid)
{
    console.log('---- drawBoard')

    var board = $('.offertMaterialflaeche')
    var posTable = $('.posTable')

    var sql = "SELECT * FROM offert_zuschnitt_pos WHERE FK_OFFERTZUSCHNITT_UID = " + off_uid + " ORDER BY OFFERTZUSCHNITT_POS ASC"

    console.log('---- drawBoard1')

    $('.offertMaterialflaeche > #zuschnittPos').remove()

    console.log('---- drawBoard2')

    db.all(sql, [], (err, rows) => 
    {
        console.log('---- drawBoard3')

        if (err) 
        {
          console.log('DB Fehler drawBoard: ' + err);
          throw err;
        }

        rows.forEach((row) => 
        {   
            console.log('---- drawBoard4')
            num = row.OFFERTZUSCHNITT_POS
            l = row.LAENGE
            b = row.BREITE
            x_pos = row.X_POS
            y_pos = row.Y_POS

            var posTableEntry = '<div class="posTableEntry">' +
                                    '<div class="entryNum">' +
                                        '<span class="entryNumTxt">'+num+'</span>' +
                                    '</div>' +
                                    '<div class="entryBlock">'+      
                                        '<div class="block">Länge: '+l+'</div>'+
                                        '<div class="block">Breite: '+b+'</div>'+
                                        '<div class="block">X Position: '+x_pos+'</div>'+
                                        '<div class="block">Y Position: '+y_pos+'</div>'+
                                    '</div>' +
                                '</div>'

            posTable.append(posTableEntry)

            var html = '<div id="zuschnittPos" draggable="true" ondragstart="drag(event)" class="zuschnittPos'+num+'">' +            
                            '<div class="zuschnittNum">'+ num +'</div>' +
                            '<div class="zuschnittLaenge">'+ l +'</div>' +
                            '<div class="zuschnittBreite">'+ b +'</div>' +
                        '</div>'

            board.append(html)
            
            lastPos = $('.offertMaterialflaeche > #zuschnittPos').last()

            lastPos.css('width',l+'px')
            lastPos.css('height',b+'px')

            lastPos.css('top',y_pos+'px')
            lastPos.css('left',x_pos+'px')

        })

    })

}

function changeSize(faktor)
{
    var i = 0

    var prev_l
    var prev_b

    $('.offertMaterialflaeche > #zuschnittPos').each(function ()
    {
        console.log('class: ' + $(this))

        n = $(this)[0].children[0].innerText
        l = $(this)[0].children[1].innerText
        b = $(this)[0].children[2].innerText

        console.log('BEFORE N: ' + n + ' L: ' + l + ' B: ' + b)

        if (faktor == 1)
        {
            l = (l*2) / 2
            b = (b*2) / 2

            if (i>0)
            {
                $(this).css('left', prev_l*2 + 'px')    
            }

            $(this)[0].children[1].innerText = l
            $(this)[0].children[2].innerText = b              
        }
        else
        {
            l = l * 2
            b = b * 2

            if (i>0)
            {
                $(this).css('left', prev_l + 'px')    
            }

            $(this)[0].children[1].innerText = l/2
            $(this)[0].children[2].innerText = b/2            

        }

        console.log('AFTER N: ' + n + ' L: ' + l + ' B: ' + b)

        prev_l = l
        prev_b = b

        $(this).css('width', l + 'px')
        $(this).css('height', b + 'px')

        i = i + 1        
    })
}



jQuery(document).ready(function($)
{
    console.log('offert zuschnitt ready...')

    drawBoard(58)


    // var options = { // put in gridstack options here
    //     disableOneColumnMode: true, // for jfiddle small window size
    //     float: true,
    //     animate: true,
    //     always_show_resize_handle: true,
    //     cellHeight: 110,
    //     verticalMargin: 18,
    //     horizontalMargin: 9,
    //     placeholder_class: 'grid-stack-placeholder',
    //     acceptWidgets: '.grid-stack-item'
    //   };
    //   var grid = GridStack.init(options);
      

    //   var count = 0;

    //   var items = [
    //     {x: 0, y: 0, w: 2, h: 6, content: 'my first widget'}, // will default to location (0,0) and 1x1
    //     {x: 2, y: 20, w: 2, h: 0, content: 'another longer widget!'} // will be placed next at (1,0) and 2x1
    //   ];
    // //   var items = [
    // //         {x: 0, y: 0, w: 1, h: 75 },
    // //         {x: 2, y: 2, w: 2, h: 2},
    // //     ];

    // //grid.load(items);




    //$("#zuschnittPos").draggable() = function() { jquery_ui.draggable()};  

    $(document).on("focusout",'.edit_offert_zuschnitt_laenge:input', function(e)   
    {
        var l = parseInt($(this).val())
        l1 = l + 1
        l10 = l + 10

        console.log('laenge focus out: ' + $(this).val())
        $('.board-item').css('height',l10+'px')
        $('.offertMaterialflaeche').css('height',l1+'px')
    })
    
    $(document).on("focusout",'.edit_offert_zuschnitt_breite:input', function(e)   
    {
        var b = parseInt($(this).val())
        b1 = b + 1
        b10 = b + 10        

        console.log('breite focus out:  ' + $(this).val())
        $('.board-item').css('width',b10+'px')
        $('.board-item').css('max-width',b10+'px')
        $('.offertMaterialflaeche').css('width',b1+'px')     
    })


    $(document).on("change",'.ms_entry', function(e)   
    {
        var v = $(this).val()
        var w = parseInt($('.offertMaterialflaeche').css('width'))
        var h = parseInt($('.offertMaterialflaeche').css('height'))
        
        switch (v)
        {
            case '11':  console.log('11')
                     // $('.offertMaterialflaeche').css('background-size','10px 10px')
                      $('.offertMaterialflaeche').css('width',w/2+'px')
                      $('.offertMaterialflaeche').css('height',h/2+'px')
                      changeSize(1)
                break;

            case '12':  console.log('12')
                     // $('.offertMaterialflaeche').css('background-size','20px 20px')
                     $('.offertMaterialflaeche').css('width',w*2+'px')
                     $('.offertMaterialflaeche').css('height',h*2+'px')                     
                      changeSize(2)
                break;

        }

        
    })

    
    $(document).on("click",'.posTableEntry', function(e)   
    {
        $('.posTableEntry').each(function() 
        {           
            $(this).css('border','unset')
            $(this).css('background-color','rgba(1,1,1,0.2)')
        
        })

        $('.offertMaterialflaeche > #zuschnittPos').each(function() 
        {
            $(this).css('background-color','rgba(1,1,1,0.8)')
        })

        var num = $(this)[0].children[0].innerText

        $('.zuschnittPos'+num).css('background-color','rgba(255, 153, 0, 0.61)')

        $(this).css('background-color','rgba(193, 27, 27, 0.5)')        
        $(this).css('border','1px solid orange')
        
    })

})