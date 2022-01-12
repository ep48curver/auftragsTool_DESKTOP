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

var board_elem
var drag_elem
var offsetX
var offsetY

var v_screenX
var v_screenY

var setX
var setY 


ipcRenderer.on('fill-offert-zuschnitt-window', (event, arg) => 
{    
    //drawBoard(arg)
})

function allowDrop(ev) 
{
    console.log('allowDrop')

    // because of divs in drag container
    if (String(ev.target.className).match(/zuschnittPos*/) != null)
    {
        drag_elem = ev.target     
    }
    else
    {
        drag_elem = ev.target.parentElement
    }    

    // Board dimensions
    boardWidth = ev.currentTarget.clientWidth
    boardHeight = ev.currentTarget.clientHeight

    // Element Width/Height
    elem_height = drag_elem.offsetHeight
    elem_width = drag_elem.offsetWidth

    // Click position inner container zuschnittPos
    click_x_pos_elem = ev.offsetX
    click_y_pos_elem = ev.offsetY

    // get coordinates left corner of drag div
    orig_x_pos = (elem_width - click_x_pos_elem) - boardWidth
    orig_y_pos = (elem_height - click_y_pos_elem) - boardHeight

    // Click position in parent board
    elem_pos_x = drag_elem.offsetLeft
    elem_pos_y = drag_elem.offsetTop

    drop_x = $('.'+drag_elem.className).position().left
    drop_y = $('.'+drag_elem.className).position().top

    var new_x = offsetX - ev.offsetX
    var new_y = offsetY - ev.offsetY
    
    // console.log('-------------new_x LEFT: ' + new_x)
    // console.log('-------------new_y TOP: ' + new_y)

    new_x = elem_pos_x - new_x
    new_y = elem_pos_y - new_y 
     

    if (new_x < 0)
    {
       new_x = 0
    }
    else
    {
        if ((390 - elem_width) < new_x)
        {
            new_x = 390 - elem_width
        }    
    }

    if (new_y < 0)
    {
       new_y = 0
    }
    else
    {
        if ((700 - elem_height) < new_y)
        {
            new_y = 700 - elem_height
        }
    }

    setX = new_x
    setY = new_y

    if (String(ev.target.className) == 'offertMaterialflaeche')
    {
        board_elem = ev.target   
        // drag_elem = ev.target   

        new_x = (click_x_pos_elem - offsetX)
        new_y = (click_y_pos_elem - offsetY)

        clName = drag_elem.className

        // console.log('-------------new_x LEFT: ' + new_x)
        // console.log('-------------new_y TOP: ' + new_y)

        $('.block.x')[0].innerHTML = 'X Pos: ' + new_x
        $('.block.y')[0].innerHTML = 'Y Pos: ' + new_y

        $('.'+clName).css('left',new_x +'px')    
        $('.'+clName).css('top',new_y +'px')
    
    }
    else
    {
        if (String(ev.target.className).match(/zuschnittPos*/) != null)
        {           
            board_elem = ev.target.parentElement
            // drag_elem = ev.target
        }
        else
        {
            board_elem = ev.target.parentElement.parentElement
            // drag_elem = ev.target.parentElement
        }    


        clName = drag_elem.className

        blockIndex = parseInt(clName.substring(12,clName.length)) - 1

        // console.log('-------------new_x LEFT: ' + setX)
        // console.log('-------------new_y TOP: ' + setY)        

        $('.block.x')[blockIndex].innerHTML = 'X Pos: ' + setX
        $('.block.y')[blockIndex].innerHTML = 'Y Pos: ' + setY

        $('.'+clName).css('left',setX +'px')    
        $('.'+clName).css('top',setY +'px') 
    }

    ev.preventDefault();
}
  
function drag(ev) 
{
    console.log('drag')

    dragged_element = ev.currentTarget
    offsetX = ev.offsetX
    offsetY = ev.offsetY

    ev.dataTransfer.setData("target", ev.target);
    
}
 
function onDragEnd(ev)
{
    // console.log('ON Drag End')

    // drop_x = $('.'+drag_elem.className).position().left
    // drop_y = $('.'+drag_elem.className).position().top
    
    // console.log('drop x: ' + drop_x)
    // console.log('drop y: ' + drop_y)

}

function drop(ev) 
{
    console.log('-------------- DROP : ' + String(ev.target.className))

    var clName
    
    if (String(ev.target.className) == 'offertMaterialflaeche')
    {
        board_elem = ev.target   
        // drag_elem = ev.target   

        new_x = (click_x_pos_elem - offsetX)
        new_y = (click_y_pos_elem - offsetY)

        clName = drag_elem.className

        console.log('-------------new_x LEFT: ' + new_x)
        console.log('-------------new_y TOP: ' + new_y)

        $('.'+clName).css('left',new_x +'px')    
        $('.'+clName).css('top',new_y +'px')
    
    }
    else
    {
        if (String(ev.target.className).match(/zuschnittPos*/) != null)
        {           
            board_elem = ev.target.parentElement
            // drag_elem = ev.target
        }
        else
        {
            board_elem = ev.target.parentElement.parentElement
            // drag_elem = ev.target.parentElement
        }    

        clName = drag_elem.className

        console.log('-------------new_x LEFT: ' + setX)
        console.log('-------------new_y TOP: ' + setY)        

        $('.'+clName).css('left',setX +'px')    
        $('.'+clName).css('top',setY +'px') 
    }

    ev.preventDefault();
    
}

function checkCollision(ev)
{
    //console.log('Check collision(ondragover zuschnittPos): ' + ev.target.className + ' currentTarget: ' + ev.currentTarget)

    if (ev.target.className == 'zuschnittNum')
    {
        elem = ev.target.parentElement
    }
    else
    {
        elem = ev.target
    }


    if ((ev.target.className != elem.className))
    {
        console.log('Collision detected: ' + ev.target.className  + ' elem.className: ' + elem.className)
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
                                        '<div class="block x">X Position: '+x_pos+'</div>'+
                                        '<div class="block y">Y Position: '+y_pos+'</div>'+
                                    '</div>' +
                                '</div>'

            posTable.append(posTableEntry)

            //var html = '<div id="zuschnittPos" draggable="true" ondragstart="drag(event)" ondragover="checkCollision(event)" class="zuschnittPos'+num+'">' +            
            var html = '<div id="zuschnittPos" draggable="true" ondragstart="drag(event)"class="zuschnittPos'+num+'">' +            
                            '<div draggable="true" class="zuschnittNum">'+ num +'</div>' +
                            '<div draggable="true" class="zuschnittLaenge">'+ l +'</div>' +
                            '<div draggable="true" class="zuschnittBreite">'+ b +'</div>' +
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

        $('.zuschnittPos'+num).css('background-color','rgba(193, 27, 27, 0.7)')

        $(this).css('background-color','rgba(193, 27, 27, 0.5)')        
        $(this).css('border','1px solid orange')
        
    })

})