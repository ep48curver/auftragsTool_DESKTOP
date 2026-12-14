//window.$ = window.jQuery = require('../../js/jquery.min.js');
window.$ = window.jQuery = require('../../js/jquery-1.12.4.min.js');
var jquery_ui = require('../../js/jquery-ui.js');

console.log('init offertWindow...');

const {ipcRenderer} = require('electron')

var app = require('@electron/remote'); 
var dialog = app.dialog;
var fs = require('fs');

const path = require('path');  
// Importing BrowserWindow from Main
const BrowserWindow = app.BrowserWindow;

require('../../js/menu')
require('../../js/ipc')
require('../objects/offert');
require('../objects/offert_zuschnitt_pos');

var pos = initOffertZuschnittPos()

require('../../js/modules/dateFunctions')
var async_DBMODULE = require('../../js/modules/db/async_db.js'); 

var connectToDB = require('../../js/modules/db/db');
const { GridStack } = require('gridstack');
var db = connectToDB();
console.log('1 connectToDB 23')

var board_elem
var drag_elem
var offsetX
var offsetY

var v_screenX
var v_screenY

var setX
var setY 

var orig_posX
var orig_posY

ipcRenderer.on('fill-offert-zuschnitt-window', (event, arg) => 
{    
    //drawBoard(arg)
})

function allowDrop(ev) 
{
    console.log('allowDrop')

    var f = $('input[name=masstab]:checked').val()

    if (f == 11) f=1
    else f=2

    currentTarget = ev.currentTarget

    // because of divs in drag container
    if (String(ev.target.className).match(/zuschnittPos*/) != null)
    {
        drag_elem = ev.target     
    }
    else
    {
        drag_elem = dragged_element
    }    

    // Board dimensions
    boardWidth = parseInt(ev.currentTarget.offsetWidth)
    boardHeight = parseInt(ev.currentTarget.offsetHeight)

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
    
    new_x = elem_pos_x - new_x
    new_y = elem_pos_y - new_y 
     

    if (new_x < 0)
    {
       new_x = 0
    }
    else
    {
        if ((boardWidth - elem_width) < new_x)
        {
            new_x = boardWidth - elem_width
        }    
    }

    if (new_y < 0)
    {
       new_y = 0
    }
    else
    {
        if ((boardHeight - elem_height) < new_y)
        {
            new_y = boardHeight - elem_height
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
        blockIndex = parseInt(clName.substring(12,clName.length)) - 1

        chk = checkCollision(ev)
        chk = 0

        if (chk == 0)
        {            
            $('.'+clName).css('left',new_x +'px')    
            $('.'+clName).css('top',new_y +'px')

            if (String(clName).match(/zuschnittPos*/))
            {
                $('.'+clName).css('background-color','rgba(1,1,1,0.7)')   
                $('.'+clName).css('text-decoration','unset')   
            } 

            x1 =      '<div class="blockIcon">' +                                         
                          '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-up-left" viewBox="0 0 16 16">' +
                              '<path fill-rule="evenodd" d="M7.364 3.5a.5.5 0 0 1 .5-.5H14.5A1.5 1.5 0 0 1 16 4.5v10a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 3 14.5V7.864a.5.5 0 1 1 1 0V14.5a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 .5-.5v-10a.5.5 0 0 0-.5-.5H7.864a.5.5 0 0 1-.5-.5z"/>' +
                              '<path fill-rule="evenodd" d="M0 .5A.5.5 0 0 1 .5 0h5a.5.5 0 0 1 0 1H1.707l8.147 8.146a.5.5 0 0 1-.708.708L1 1.707V5.5a.5.5 0 0 1-1 0v-5z"/>' +
                          '</svg>' +  
                      '</div>' +
                      '<div class="coordL">'+new_x+' px</div>' +
                      '<div class="coordL">'+new_y+' px</div>'
                 

            $('.block.x1')[blockIndex].innerHTML = x1

            x2 =        '<div class="blockIcon">' + 
                            '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-up-right" viewBox="0 0 16 16">' +
                                '<path fill-rule="evenodd" d="M8.636 3.5a.5.5 0 0 0-.5-.5H1.5A1.5 1.5 0 0 0 0 4.5v10A1.5 1.5 0 0 0 1.5 16h10a1.5 1.5 0 0 0 1.5-1.5V7.864a.5.5 0 0 0-1 0V14.5a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h6.636a.5.5 0 0 0 .5-.5z"/>' +
                                '<path fill-rule="evenodd" d="M16 .5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793L6.146 9.146a.5.5 0 1 0 .708.708L15 1.707V5.5a.5.5 0 0 0 1 0v-5z"/>' +
                            '</svg>' +
                        '</div>' +
                        '<div class="coordL">'+parseInt(new_x+elem_width)+' px</div>' +
                        '<div class="coordL">'+parseInt(new_y)+' px</div>' 
                 

            $('.block.x2')[blockIndex].innerHTML = x2

            //getMaxValues(58,blockIndex+1,(new_x+elem_width),new_y)
        }
        else
        {
            $('.'+clName).css('left',orig_posX +'px')    
            $('.'+clName).css('top',orig_posY +'px')     

            y1 = '<div class="blockIcon">' + 
                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-down-left" viewBox="0 0 16 16">' +
                        '<path fill-rule="evenodd" d="M7.364 12.5a.5.5 0 0 0 .5.5H14.5a1.5 1.5 0 0 0 1.5-1.5v-10A1.5 1.5 0 0 0 14.5 0h-10A1.5 1.5 0 0 0 3 1.5v6.636a.5.5 0 1 0 1 0V1.5a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 .5.5v10a.5.5 0 0 1-.5.5H7.864a.5.5 0 0 0-.5.5z"/>' +
                        '<path fill-rule="evenodd" d="M0 15.5a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 0-1H1.707l8.147-8.146a.5.5 0 0 0-.708-.708L1 14.293V10.5a.5.5 0 0 0-1 0v5z"/>' +
                    '</svg>' +
                '</div>' +
                '<div class="coordL">'+parseInt(orig_posX)+' px</div>' +
                '<div class="coordL">'+parseInt(orig_posY)+' px</div>' 

            $('.block.y1')[blockIndex].innerHTML = y1

            y2 =    '<div class="blockIcon">' + 
                        '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-down-right" viewBox="0 0 16 16">' +
                            '<path fill-rule="evenodd" d="M8.636 12.5a.5.5 0 0 1-.5.5H1.5A1.5 1.5 0 0 1 0 11.5v-10A1.5 1.5 0 0 1 1.5 0h10A1.5 1.5 0 0 1 13 1.5v6.636a.5.5 0 0 1-1 0V1.5a.5.5 0 0 0-.5-.5h-10a.5.5 0 0 0-.5.5v10a.5.5 0 0 0 .5.5h6.636a.5.5 0 0 1 .5.5z"/>' +
                            '<path fill-rule="evenodd" d="M16 15.5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1 0-1h3.793L6.146 6.854a.5.5 0 1 1 .708-.708L15 14.293V10.5a.5.5 0 0 1 1 0v5z"/>' +
                        '</svg>' +
                    '</div>' +
                    '<div class="coordL">'+parseInt(orig_posX+elem_width)+' px</div>' +
                    '<div class="coordL">'+parseInt(orig_posY+elem_height)+' px</div>' 

            $('.block.y2')[blockIndex].innerHTML = y2

            // $('.'+clName).css('background-color','rgba(1,1,1,0.1)')    
            // $('.'+clName).css('text-decoration','line-through')    
        }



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


        clName = dragged_element.className
        blockIndex = parseInt(clName.substring(12,clName.length)) - 1


        chk = checkCollision(ev)
        chk = 0 

        if (chk == 0)
        {            
            $('.'+clName).css('left',setX +'px')    
            $('.'+clName).css('top',setY +'px')

            x1 =      '<div class="blockIcon">' +                                         
                          '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-up-left" viewBox="0 0 16 16">' +
                              '<path fill-rule="evenodd" d="M7.364 3.5a.5.5 0 0 1 .5-.5H14.5A1.5 1.5 0 0 1 16 4.5v10a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 3 14.5V7.864a.5.5 0 1 1 1 0V14.5a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 .5-.5v-10a.5.5 0 0 0-.5-.5H7.864a.5.5 0 0 1-.5-.5z"/>' +
                              '<path fill-rule="evenodd" d="M0 .5A.5.5 0 0 1 .5 0h5a.5.5 0 0 1 0 1H1.707l8.147 8.146a.5.5 0 0 1-.708.708L1 1.707V5.5a.5.5 0 0 1-1 0v-5z"/>' +
                          '</svg>' +  
                      '</div>' +
                      '<div class="coordL">'+setX+' px</div>' +
                      '<div class="coordL">'+setY+' px</div>'
        

            $('.block.x1')[blockIndex].innerHTML = x1

            x2 =        '<div class="blockIcon">' + 
                            '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-up-right" viewBox="0 0 16 16">' +
                                '<path fill-rule="evenodd" d="M8.636 3.5a.5.5 0 0 0-.5-.5H1.5A1.5 1.5 0 0 0 0 4.5v10A1.5 1.5 0 0 0 1.5 16h10a1.5 1.5 0 0 0 1.5-1.5V7.864a.5.5 0 0 0-1 0V14.5a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h6.636a.5.5 0 0 0 .5-.5z"/>' +
                                '<path fill-rule="evenodd" d="M16 .5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793L6.146 9.146a.5.5 0 1 0 .708.708L15 1.707V5.5a.5.5 0 0 0 1 0v-5z"/>' +
                            '</svg>' +
                        '</div>' +
                        '<div class="coordL">'+parseInt(setX+elem_width)+' px</div>' +
                        '<div class="coordL">'+parseInt(setY)+' px</div>' 
               

            $('.block.x2')[blockIndex].innerHTML = x2          

            y1 = '<div class="blockIcon">' + 
                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-down-left" viewBox="0 0 16 16">' +
                        '<path fill-rule="evenodd" d="M7.364 12.5a.5.5 0 0 0 .5.5H14.5a1.5 1.5 0 0 0 1.5-1.5v-10A1.5 1.5 0 0 0 14.5 0h-10A1.5 1.5 0 0 0 3 1.5v6.636a.5.5 0 1 0 1 0V1.5a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 .5.5v10a.5.5 0 0 1-.5.5H7.864a.5.5 0 0 0-.5.5z"/>' +
                        '<path fill-rule="evenodd" d="M0 15.5a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 0-1H1.707l8.147-8.146a.5.5 0 0 0-.708-.708L1 14.293V10.5a.5.5 0 0 0-1 0v5z"/>' +
                    '</svg>' +
                '</div>' +
                '<div class="coordL">'+parseInt(setX)+' px</div>' +
                '<div class="coordL">'+parseInt(setY+elem_height)+' px</div>' 

            $('.block.y1')[blockIndex].innerHTML = y1


            y2 =    '<div class="blockIcon">' + 
                        '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-down-right" viewBox="0 0 16 16">' +
                            '<path fill-rule="evenodd" d="M8.636 12.5a.5.5 0 0 1-.5.5H1.5A1.5 1.5 0 0 1 0 11.5v-10A1.5 1.5 0 0 1 1.5 0h10A1.5 1.5 0 0 1 13 1.5v6.636a.5.5 0 0 1-1 0V1.5a.5.5 0 0 0-.5-.5h-10a.5.5 0 0 0-.5.5v10a.5.5 0 0 0 .5.5h6.636a.5.5 0 0 1 .5.5z"/>' +
                            '<path fill-rule="evenodd" d="M16 15.5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1 0-1h3.793L6.146 6.854a.5.5 0 1 1 .708-.708L15 14.293V10.5a.5.5 0 0 1 1 0v5z"/>' +
                        '</svg>' +
                    '</div>' +
                    '<div class="coordL">'+parseInt(setX+elem_width)+' px</div>' +
                    '<div class="coordL">'+parseInt(setY+elem_height)+' px</div>' 

            $('.block.y2')[blockIndex].innerHTML = y2

            if (String(clName).match(/zuschnittPos*/))
            {
                $('.'+clName).css('background-color','rgba(1,1,1,0.7)')   
                $('.'+clName).css('text-decoration','unset')   
            }             
        }
        else
        {
            $('.'+clName).css('left',orig_posX +'px')    
            $('.'+clName).css('top',orig_posY +'px')             
            
            y1 = '<div class="blockIcon">' + 
                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-down-left" viewBox="0 0 16 16">' +
                        '<path fill-rule="evenodd" d="M7.364 12.5a.5.5 0 0 0 .5.5H14.5a1.5 1.5 0 0 0 1.5-1.5v-10A1.5 1.5 0 0 0 14.5 0h-10A1.5 1.5 0 0 0 3 1.5v6.636a.5.5 0 1 0 1 0V1.5a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 .5.5v10a.5.5 0 0 1-.5.5H7.864a.5.5 0 0 0-.5.5z"/>' +
                        '<path fill-rule="evenodd" d="M0 15.5a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 0-1H1.707l8.147-8.146a.5.5 0 0 0-.708-.708L1 14.293V10.5a.5.5 0 0 0-1 0v5z"/>' +
                    '</svg>' +
                '</div>' +
                '<div class="coordL">'+parseInt(orig_posX)+' px</div>' +
                '<div class="coordL">'+parseInt(orig_posY+elem_height)+' px</div>' 

            $('.block.y1')[blockIndex].innerHTML = y1


            y2 =    '<div class="blockIcon">' + 
                        '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-down-right" viewBox="0 0 16 16">' +
                            '<path fill-rule="evenodd" d="M8.636 12.5a.5.5 0 0 1-.5.5H1.5A1.5 1.5 0 0 1 0 11.5v-10A1.5 1.5 0 0 1 1.5 0h10A1.5 1.5 0 0 1 13 1.5v6.636a.5.5 0 0 1-1 0V1.5a.5.5 0 0 0-.5-.5h-10a.5.5 0 0 0-.5.5v10a.5.5 0 0 0 .5.5h6.636a.5.5 0 0 1 .5.5z"/>' +
                            '<path fill-rule="evenodd" d="M16 15.5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1 0-1h3.793L6.146 6.854a.5.5 0 1 1 .708-.708L15 14.293V10.5a.5.5 0 0 1 1 0v5z"/>' +
                        '</svg>' +
                    '</div>' +
                    '<div class="coordL">'+parseInt(orig_posX+elem_width)+' px</div>' +
                    '<div class="coordL">'+parseInt(orig_posY+elem_height)+' px</div>' 

            $('.block.y2')[blockIndex].innerHTML = y2
 
        }
    }

    ev.preventDefault();
}
  
function drag(ev) 
{
    console.log('drag')

    dragged_element = ev.currentTarget
    offsetX = ev.offsetX
    offsetY = ev.offsetY

    orig_posX = ev.target.offsetLeft
    orig_posY = ev.target.offsetTop

    ev.dataTransfer.setData("target", ev.target);
    
}
 
function dragOver(ev)
{

    if (dragged_element.className != ev.target.className)
    {
        console.log('DRAG OVER!!!!!!!!!!!!!!!' + ev.target.className)
        console.log('DRAG OVER!!!!!!!!!!!!!!!' + ev.currentTarget.className)
    }

    ev.preventDefault()
}

// function onDragEnd(ev)
// {
//     console.log('ON Drag End')

//     drop_x = $('.'+drag_elem.className).position().left
//     drop_y = $('.'+drag_elem.className).position().top
    
//     console.log('drop x: ' + drop_x)
//     console.log('drop y: ' + drop_y)
// }

function drop(ev) 
{
    console.log('ON DROP')

    drop_x = $('.'+drag_elem.className).position().left
    drop_y = $('.'+drag_elem.className).position().top
    drop_radius = parseInt($('.'+drag_elem.className).css('border-radius'))
    
    drop_width = $('.'+drag_elem.className).width()+2
    drop_height = $('.'+drag_elem.className).height()+2

    posNum = parseInt(String(drag_elem.className).substring(12,15))

    console.log('drop x: ' + drop_x)
    console.log('drop y: ' + drop_y)

    pos.laenge.value = drop_width
    pos.breite.value = drop_height
    pos.radius.value = drop_radius
    pos.x_pos.value = drop_x
    pos.y_pos.value = drop_y
    
    console.log('-------------- DROP : ' + String(ev.target.className))

    async_DBMODULE.updateOffertzuschnittPos(58, posNum ,pos)

    setTimeout(
        function() 
        {
            drawBoard(0,58)
        }, 
    500); 
    
    
    
}

function checkCollision(ev)
{    

    console.log('checkCollision: ' + dragged_element.className)
    //console.log('checkCollision: ' + $(this)[0].className)
    
    chk_startX = 0
    chk_endX = 0
    chk_startY = 0
    chk_endY = 0

    rangesAll = new Array()

    $('div#zuschnittPos').each(function ()
    {
        if ($(this)[0].className != ev.target.className)
        {
            console.log('add ' + $(this)[0].className)

            elem = $('.'+$(this)[0].className)

            obj_position = elem.position()

            elem_x = obj_position.left
            elem_y = obj_position.top

            elem_w = elem.width()
            elem_h = elem.height()

            start_x = elem_x
            end_x = elem_x + elem_w

            start_y = elem_y
            end_y = elem_y + elem_h

            range = 
            { 
                startX: start_x, 
                endX: end_x, 
                startY: start_y,
                endY: end_y
            }

            rangesAll.push(range)
        }
        else
        {
            console.log('dragged object ' + dragged_element.className)
            elem = $('.'+dragged_element.className)

            obj_position = elem.position()

            elem_x = obj_position.left
            elem_y = obj_position.top

            elem_w = elem.width()
            elem_h = elem.height()

            chk_startX = elem_x
            chk_endX = elem_x + elem_w

            chk_startY = elem_y
            chk_endY = elem_y + elem_h


        }



    })

    rc = 0
    rangesAll.forEach(function(r)
    {
        if ( (chk_startX > r.startX && chk_startX < r.endX) && (chk_startY > r.startY && chk_startY < r.endY) )
        {
            rc = 1
        }
        else
        {
            if (rc != 1)
            {
                rc = 0
            }                
        }
    })

    return rc

}


function drawBoard(drawPosDetails,off_uid)
{
    console.log('---- drawBoard')

    var biggestX = new Array()
    var biggestY = new Array()

    var zuschnittPosSizes = new Array()
    var completeSize = 0
    var objSize = 0 

    var objCM = 0 
    var objM = 0

    var board = $('.offertMaterialflaeche')
    var posTable = $('.posTable')

    var sql = "SELECT * FROM offert_zuschnitt_pos WHERE FK_OFFERTZUSCHNITT_UID = " + off_uid + " ORDER BY OFFERTZUSCHNITT_POS ASC"

    console.log('---- drawBoard1')

    $('.offertMaterialflaeche > #zuschnittPos').remove()

    if (drawPosDetails == 1) $('.posTable > .posTableEntry').remove()


    db.all(sql, [], (err, rows) => 
    {
        //console.log('---- drawBoard3')

        if (err) 
        {
            console.log('DB Fehler drawBoard: ' + err);
            throw err;
        }

        rows.forEach((row) => 
        {   
            // console.log('---- drawBoard4')
            num = row.OFFERTZUSCHNITT_POS
            l = row.LAENGE
            b = row.BREITE
            r = row.RADIUS
            x_pos = row.X_POS
            y_pos = row.Y_POS

            biggestX.push(parseInt(x_pos+l))
            biggestY.push(parseInt(y_pos+b))
            
            if ((l == b) && (b == r))
            {
                console.log('-----------------------------Kreisfläche')

                objCM = Math.PI / 4 * parseFloat(Math.pow(l,2))
                objM = objCM/10000

                console.log('add CircleSize: ' + objCM + ' cm²')
                console.log('add CircleSize: ' + objM + ' m²')
            }
            else
            {
                objCM = parseInt(l*b)
                objM = objCM/10000

                console.log('-----------------------------QuadratFläche')
                console.log('add Size: ' + objCM + ' cm²')
                console.log('add Size: ' + objM + ' m²')
            }
            
            zuschnittPosSizes.push(objCM)
            objSize = parseFloat(objM)
            completeSize += parseFloat(objSize)

            console.log('completeSize: ' + completeSize)

            var posTableEntry = '<div class="posTableEntry">' +
                                    '<div class="entryNum">' +
                                        '<span class="entryNumTxt">'+num+'</span>' +
                                        '<div class="del_zuschnittPos">' +
                                            '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" class="bi bi-trash2-fill" viewBox="-2 -2 20 20">' +
                                            '<path d="M2.037 3.225A.703.703 0 0 1 2 3c0-1.105 2.686-2 6-2s6 .895 6 2a.702.702 0 0 1-.037.225l-1.684 10.104A2 2 0 0 1 10.305 15H5.694a2 2 0 0 1-1.973-1.671L2.037 3.225zm9.89-.69C10.966 2.214 9.578 2 8 2c-1.58 0-2.968.215-3.926.534-.477.16-.795.327-.975.466.18.14.498.307.975.466C5.032 3.786 6.42 4 8 4s2.967-.215 3.926-.534c.477-.16.795-.327.975-.466-.18-.14-.498-.307-.975-.466z"/>' +
                                            '</svg>' +
                                        '</div>' +
                                    '</div>' +
                                    '<div class="entryBlock">'+   
                                        '<div class="blockEntry">'  +
                                            '<div class="block blockHeader">' +
                                                // '<div class="coordR">L </div>' +
                                                '<div class="blockIcon">' + 
                                                    '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" class="bi bi-rulers" viewBox="0 0 16 16">' +
                                                        '<path d="M1 0a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5v-1H2v-1h4v-1H4v-1h2v-1H2v-1h4V9H4V8h2V7H2V6h4V2h1v4h1V4h1v2h1V2h1v4h1V4h1v2h1V2h1v4h1V1a1 1 0 0 0-1-1H1z"/>' +
                                                    '</svg>' +                                  
                                                '</div>' +            
                                                '<div class="coordDim">' +
                                                    '<div class="coordDimVal">'+ l + ' cm' + '</div>' +
                                                    '<input class="rangeWidth" step="10" type="range" min="0" max="'+(l+500)+'" value="'+l+'">' +
                                                '</div>'+
                                                '<div class="coordDim">' +
                                                '<div class="coordDimVal">'+ b + ' cm' + '</div>' +
                                                    '<input class="rangeHeight" step="10" type="range" min="0" max="'+(b+500)+'" value="'+b+'">' +
                                                '</div>'+
                                                '<div class="coordDimR">' +
                                                    '<div class="quarter-circle-bottom-right"></div>'+
                                                    '<div class="quarter-circle-bottom-right-text">'+r+'</div>' +
                                                    '<input class="rangeRadius" type="range" min="0" max="'+l+'" value="'+r+'">' +
                                                '</div>' +
                                            '</div>' +       
                                        '</div>' +
                                        '<div class="blockEntry">'  +
                                            '<div class="block">' +
                                                // '<div class="coordR">X</div>' +
                                                '<div class="blockIcon">' +                                         
                                                    '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-arrows-fullscreen" viewBox="0 0 16 16">' +
                                                        '<path fill-rule="evenodd" d="M5.828 10.172a.5.5 0 0 0-.707 0l-4.096 4.096V11.5a.5.5 0 0 0-1 0v3.975a.5.5 0 0 0 .5.5H4.5a.5.5 0 0 0 0-1H1.732l4.096-4.096a.5.5 0 0 0 0-.707zm4.344 0a.5.5 0 0 1 .707 0l4.096 4.096V11.5a.5.5 0 1 1 1 0v3.975a.5.5 0 0 1-.5.5H11.5a.5.5 0 0 1 0-1h2.768l-4.096-4.096a.5.5 0 0 1 0-.707zm0-4.344a.5.5 0 0 0 .707 0l4.096-4.096V4.5a.5.5 0 1 0 1 0V.525a.5.5 0 0 0-.5-.5H11.5a.5.5 0 0 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 0 .707zm-4.344 0a.5.5 0 0 1-.707 0L1.025 1.732V4.5a.5.5 0 0 1-1 0V.525a.5.5 0 0 1 .5-.5H4.5a.5.5 0 0 1 0 1H1.732l4.096 4.096a.5.5 0 0 1 0 .707z"/>' +
                                                    '</svg>' +
                                                '</div>' +
                                                '<div class="coordL">'+objSize.toFixed(2)+' m²</div>' +
                                            '</div>'+
                                        '</div>' +                                      
                                        '<div class="blockEntry">'  +
                                            '<div class="block x1">' +
                                                // '<div class="coordR">X</div>' +
                                                '<div class="blockIcon">' +                                         
                                                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-up-left" viewBox="0 0 16 16">' +
                                                        '<path fill-rule="evenodd" d="M7.364 3.5a.5.5 0 0 1 .5-.5H14.5A1.5 1.5 0 0 1 16 4.5v10a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 3 14.5V7.864a.5.5 0 1 1 1 0V14.5a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 .5-.5v-10a.5.5 0 0 0-.5-.5H7.864a.5.5 0 0 1-.5-.5z"/>' +
                                                        '<path fill-rule="evenodd" d="M0 .5A.5.5 0 0 1 .5 0h5a.5.5 0 0 1 0 1H1.707l8.147 8.146a.5.5 0 0 1-.708.708L1 1.707V5.5a.5.5 0 0 1-1 0v-5z"/>' +
                                                    '</svg>' +  
                                                '</div>' +
                                                '<div class="coordL">'+x_pos+' px</div>' +
                                                '<div class="coordL">'+y_pos+' px</div>'+
                                            '</div>'+
                                            '<div class="block x2">' + 
                                                // '<div class="coordR">Y</div>' +
                                                 '<div class="blockIcon">' + 
                                                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-up-right" viewBox="0 0 16 16">' +
                                                        '<path fill-rule="evenodd" d="M8.636 3.5a.5.5 0 0 0-.5-.5H1.5A1.5 1.5 0 0 0 0 4.5v10A1.5 1.5 0 0 0 1.5 16h10a1.5 1.5 0 0 0 1.5-1.5V7.864a.5.5 0 0 0-1 0V14.5a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h6.636a.5.5 0 0 0 .5-.5z"/>' +
                                                        '<path fill-rule="evenodd" d="M16 .5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793L6.146 9.146a.5.5 0 1 0 .708.708L15 1.707V5.5a.5.5 0 0 0 1 0v-5z"/>' +
                                                    '</svg>' +
                                                '</div>' +
                                                '<div class="coordL">'+parseInt(x_pos+l)+' px</div>' +
                                                '<div class="coordL">'+parseInt(y_pos)+' px</div>' +
                                            '</div>' +
                                        '</div>' +                                                                                
                                        '<div class="blockEntry">'  +
                                            '<div class="block y1">' + 
                                                // '<div class="coordR">Y</div>' +
                                                 '<div class="blockIcon">' + 
                                                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-down-left" viewBox="0 0 16 16">' +
                                                        '<path fill-rule="evenodd" d="M7.364 12.5a.5.5 0 0 0 .5.5H14.5a1.5 1.5 0 0 0 1.5-1.5v-10A1.5 1.5 0 0 0 14.5 0h-10A1.5 1.5 0 0 0 3 1.5v6.636a.5.5 0 1 0 1 0V1.5a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 .5.5v10a.5.5 0 0 1-.5.5H7.864a.5.5 0 0 0-.5.5z"/>' +
                                                        '<path fill-rule="evenodd" d="M0 15.5a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 0-1H1.707l8.147-8.146a.5.5 0 0 0-.708-.708L1 14.293V10.5a.5.5 0 0 0-1 0v5z"/>' +
                                                    '</svg>' +
                                                '</div>' +
                                                '<div class="coordL">'+parseInt(x_pos)+' px</div>' +
                                                '<div class="coordL">'+parseInt(y_pos+b)+' px</div>' +
                                            '</div>' +
                                            '<div class="block y2">' + 
                                                // '<div class="coordR">Y</div>' +
                                                 '<div class="blockIcon">' + 
                                                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-down-right" viewBox="0 0 16 16">' +
                                                        '<path fill-rule="evenodd" d="M8.636 12.5a.5.5 0 0 1-.5.5H1.5A1.5 1.5 0 0 1 0 11.5v-10A1.5 1.5 0 0 1 1.5 0h10A1.5 1.5 0 0 1 13 1.5v6.636a.5.5 0 0 1-1 0V1.5a.5.5 0 0 0-.5-.5h-10a.5.5 0 0 0-.5.5v10a.5.5 0 0 0 .5.5h6.636a.5.5 0 0 1 .5.5z"/>' +
                                                        '<path fill-rule="evenodd" d="M16 15.5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1 0-1h3.793L6.146 6.854a.5.5 0 1 1 .708-.708L15 14.293V10.5a.5.5 0 0 1 1 0v5z"/>' +
                                                    '</svg>' +
                                                '</div>' +
                                                '<div class="coordL">'+parseInt(x_pos+l)+' px</div>' +
                                                '<div class="coordL">'+parseInt(y_pos+b)+' px</div>' +
                                            '</div>' +
                                        '</div>' +                                                                                                                      
                                    '</div>' +
                                '</div>'



            if (drawPosDetails == 1) posTable.append(posTableEntry)

            //var html = '<div id="zuschnittPos" draggable="true" ondragstart="drag(event)" ondragover="checkCollision(event)" class="zuschnittPos'+num+'">' +            
            var html = '<div id="zuschnittPos" draggable="true" ondragover="dragOver(event)" ondragstart="drag(event)" class="zuschnittPos'+num+'">' +            
                            '<div draggable="true" class="zuschnittNum">'+ num +'</div>' +
                            '<div draggable="true" class="zuschnittLaenge">'+ l +'</div>' +
                            '<div draggable="true" class="zuschnittBreite">'+ b +'</div>' +
                        '</div>'

            board.append(html)
            
            lastPos = $('.offertMaterialflaeche > #zuschnittPos').last()

            lastPos.css('width',l+'px')
            lastPos.css('height',b+'px')
            lastPos.css('border-radius',r+'px')

            lastPos.css('top',y_pos+'px')
            lastPos.css('left',x_pos+'px')

        })

        console.log('Stofffläche: ' + completeSize)

        bX = Math.max.apply(null,biggestX)
        bY = Math.max.apply(null,biggestY)

        console.log('MAX X: ' + bX)
        console.log('MAX Y: ' + bY)

        $('.maxX').remove()
        board.append('<div class="maxX"></div>')        

        $('.maxX').css('width',bX+'px')
        $('.maxX').css('height',bY+'px')        

        heightIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-hr" viewBox="-2 -2 16 16">' +
                       '<path d="M12 3H4a1 1 0 0 0-1 1v2.5H2V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2.5h-1V4a1 1 0 0 0-1-1zM2 9.5h1V12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V9.5h1V12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5zm-1.5-2a.5.5 0 0 0 0 1h15a.5.5 0 0 0 0-1H.5z"/>' +
                     '</svg>'

        widthIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-vr" viewBox="-2 -2 16 16">' +
                        '<path d="M3 12V4a1 1 0 0 1 1-1h2.5V2H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2.5v-1H4a1 1 0 0 1-1-1zm6.5 1v1H12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H9.5v1H12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H9.5zM8 16a.5.5 0 0 1-.5-.5V.5a.5.5 0 0 1 1 0v15a.5.5 0 0 1-.5.5z"/>' +
                    '</svg>'        
                    
        flaecheIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" fill="currentColor" class="bi bi-arrows-fullscreen" viewBox="-2 -4 20 20">' +
                            '<path fill-rule="evenodd" d="M5.828 10.172a.5.5 0 0 0-.707 0l-4.096 4.096V11.5a.5.5 0 0 0-1 0v3.975a.5.5 0 0 0 .5.5H4.5a.5.5 0 0 0 0-1H1.732l4.096-4.096a.5.5 0 0 0 0-.707zm4.344 0a.5.5 0 0 1 .707 0l4.096 4.096V11.5a.5.5 0 1 1 1 0v3.975a.5.5 0 0 1-.5.5H11.5a.5.5 0 0 1 0-1h2.768l-4.096-4.096a.5.5 0 0 1 0-.707zm0-4.344a.5.5 0 0 0 .707 0l4.096-4.096V4.5a.5.5 0 1 0 1 0V.525a.5.5 0 0 0-.5-.5H11.5a.5.5 0 0 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 0 .707zm-4.344 0a.5.5 0 0 1-.707 0L1.025 1.732V4.5a.5.5 0 0 1-1 0V.525a.5.5 0 0 1 .5-.5H4.5a.5.5 0 0 1 0 1H1.732l4.096 4.096a.5.5 0 0 1 0 .707z"/>' +
                      '</svg>'                     

        $('#biggestX')[0].innerHTML = heightIcon + ' ' + parseFloat(bY/100).toFixed(2) + ' m'
        $('#biggestY')[0].innerHTML = widthIcon + ' ' + parseFloat(bX/100).toFixed(2) + ' m'

        $('#compSize')[0].innerHTML = flaecheIcon + '<div class="flaecheText">' + completeSize.toFixed(2) + ' m²</div>'
        
    })

}


function getMaxValues(off_uid, zuschnittPos_num, obj_newX, obj_newY)
{
    console.log('----------------getMaxValues...')

    var biggestX = new Array()
    var biggestY = new Array()

    biggestX.push(obj_newX)
    biggestY.push(obj_newY)

    var zuschnittPosSizes = new Array()
    var completeSize = 0
    var objSize = 0 

    var objCM = 0 
    var objM = 0

    var sql = "SELECT * FROM offert_zuschnitt_pos WHERE FK_OFFERTZUSCHNITT_UID = " + off_uid + " AND OFFERTZUSCHNITT_POS != " + zuschnittPos_num + " ORDER BY OFFERTZUSCHNITT_POS ASC"

    db.all(sql, [], (err, rows) => 
    {
        //console.log('---- drawBoard3')

        if (err) 
        {
            console.log('DB Fehler drawBoard: ' + err);
            throw err;
        }

        rows.forEach((row) => 
        {   
            // console.log('---- drawBoard4')
            num = row.OFFERTZUSCHNITT_POS
            l = row.LAENGE
            b = row.BREITE
            r = row.RADIUS
            x_pos = row.X_POS
            y_pos = row.Y_POS

            biggestX.push(parseInt(x_pos+l))
            biggestY.push(parseInt(y_pos+b))


            bX = Math.max.apply(null,biggestX)
            bY = Math.max.apply(null,biggestY)
    
            console.log('MAX X: ' + bX)
            console.log('MAX Y: ' + bY)
    
            $('.maxX').css('width',bX+'px')
            $('.maxX').css('height',bY+'px')                 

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

            old_top = parseInt($(this).css('top'))
            old_left = parseInt($(this).css('left'))
        
            $(this).css('transition', 'transform 3s, box-shadow .2s, background-color .5s ease-out, width 3s, height 3s, top 3s, left 3s !important')    
            $(this).css('top', parseInt(old_top/2) + 'px')    
            $(this).css('left', parseInt(old_left/2) + 'px')      
            $(this).css('transition', 'transform 3s, box-shadow .2s, background-color .5s ease-out, width 3s, height 3s !important')    

            $(this)[0].children[1].innerText = l
            $(this)[0].children[2].innerText = b         
            
        }
        else
        {
            l = l * faktor
            b = b * faktor

            old_top = parseInt($(this).css('top'))
            old_left = parseInt($(this).css('left'))

            $(this).css('transition', 'transform 3s, box-shadow .2s, background-color .5s ease-out, width 3s, height 3s, top 3s, left 3s !important')    
            $(this).css('top', parseInt(old_top*faktor) + 'px')    
            $(this).css('left', parseInt(old_left*faktor) + 'px')    
            $(this).css('transition', 'transform 3s, box-shadow .2s, background-color .5s ease-out, width 3s, height 3s !important')    

            $(this)[0].children[1].innerText = l/faktor
            $(this)[0].children[2].innerText = b/faktor       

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

    drawBoard(1,58)

    $(document).on("mouseup",'.rangeWidth:input', function(e)   
    {
        r_width = parseInt($(this).val())
        console.log('MOUSE UP ---------- rangeWidth: ' + r_width)

        numPos = parseInt($(this).closest('.entryBlock').prev()[0].innerText)

        pos.laenge.value = r_width
        pos.breite.value = $('.zuschnittPos'+numPos).height()
        pos.radius.value = r
        pos.x_pos.value = $('.zuschnittPos'+numPos).position().left
        pos.y_pos.value = $('.zuschnittPos'+numPos).position().top

        async_DBMODULE.updateOffertzuschnittPos(58, numPos, pos)
    })

    $(document).on("mouseup",'.rangeHeight:input', function(e)   
    {
        r_height = parseInt($(this).val())
        console.log('MOUSE UP ---------- rangeHeight: ' + r_width)

        numPos = parseInt($(this).closest('.entryBlock').prev()[0].innerText)

        pos.laenge.value = $('.zuschnittPos'+numPos).width()
        pos.breite.value = r_height
        pos.radius.value = r
        pos.x_pos.value = $('.zuschnittPos'+numPos).position().left
        pos.y_pos.value = $('.zuschnittPos'+numPos).position().top

        async_DBMODULE.updateOffertzuschnittPos(58, numPos, pos)
    })

    $(document).on("mouseup",'.rangeRadius:input', function(e)   
    {
        r_radius = parseInt($(this).val())
        console.log('MOUSE UP ---------- rangeRadius: ' + r_radius)

        numPos = parseInt($(this).closest('.entryBlock').prev()[0].innerText)

        pos.laenge.value = $('.zuschnittPos'+numPos).width()
        pos.breite.value = $('.zuschnittPos'+numPos).height()
        pos.radius.value = r_radius
        pos.x_pos.value = $('.zuschnittPos'+numPos).position().left
        pos.y_pos.value = $('.zuschnittPos'+numPos).position().top

        async_DBMODULE.updateOffertzuschnittPos(58, numPos, pos)
    })    





    $(document).on("input",'.rangeWidth:input', function(e)   
    {        
        old_obj_flaeche = parseFloat($(this).parent().parent().parent().next()[0].children[0].children[1].innerText)

        r_width = parseInt($(this).val())
        console.log('rangeWidth: ' + r_width)
        r_height = parseInt($(this).closest('.blockEntry')[0].children[0].children[2].innerText)

        r_flaeche = (r_width * r_height) / 10000

        $(this).prev()[0].innerHTML = r_width + ' cm'

        var html_flaeche =  '<div class="block">' +        
                                '<div class="blockIcon">' +                                         
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-arrows-fullscreen" viewBox="0 0 16 16">' +
                                        '<path fill-rule="evenodd" d="M5.828 10.172a.5.5 0 0 0-.707 0l-4.096 4.096V11.5a.5.5 0 0 0-1 0v3.975a.5.5 0 0 0 .5.5H4.5a.5.5 0 0 0 0-1H1.732l4.096-4.096a.5.5 0 0 0 0-.707zm4.344 0a.5.5 0 0 1 .707 0l4.096 4.096V11.5a.5.5 0 1 1 1 0v3.975a.5.5 0 0 1-.5.5H11.5a.5.5 0 0 1 0-1h2.768l-4.096-4.096a.5.5 0 0 1 0-.707zm0-4.344a.5.5 0 0 0 .707 0l4.096-4.096V4.5a.5.5 0 1 0 1 0V.525a.5.5 0 0 0-.5-.5H11.5a.5.5 0 0 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 0 .707zm-4.344 0a.5.5 0 0 1-.707 0L1.025 1.732V4.5a.5.5 0 0 1-1 0V.525a.5.5 0 0 1 .5-.5H4.5a.5.5 0 0 1 0 1H1.732l4.096 4.096a.5.5 0 0 1 0 .707z"/>' +
                                    '</svg>' +
                                '</div>' +
                                '<div class="coordL">'+r_flaeche.toFixed(2)+' m²</div>' +
                            '</div>'
        
        $(this).parent().parent().parent().next().empty()
        $(this).parent().parent().parent().next().append(html_flaeche)

        numPos = $(this).parent().parent().parent().parent().prev().find('.entryNumTxt')[0].innerHTML

        entry = $('.posTable .posTableEntry')[numPos-1]

        x1 = entry.children[1].children[2].children[0].children[1]      
        old_x1 = parseInt(x1.innerText)

        // x2
        x2 = entry.children[1].children[2].children[1].children[1]        
        old_x2 = parseInt(x2.innerText)

        y1 = entry.children[1].children[3].children[0].children[1]
        old_y1 = parseInt(y1.innerText)

        // y2
        y2 = entry.children[1].children[3].children[1].children[1]
        old_y2 = parseInt(y2.innerText)

        new_x2 = (old_x1 + r_width)
        new_y2 = (old_y1 + r_height)

        x2.innerText = new_x2 + ' px'
        y2.innerText = new_x2 + ' px'

        $('.zuschnittPos'+numPos+' .zuschnittLaenge')[0].innerHTML = r_width
        $('.zuschnittPos'+numPos).css('width',r_width+'px')
    
        old_flaeche = parseFloat(String($('#compSize')[0].innerText))
        new_flaeche = (old_flaeche - old_obj_flaeche) + r_flaeche

        $('#compSize .flaecheText')[0].innerText = new_flaeche.toFixed(2) + ' m²'
    })    

    $(document).on("input",'.rangeHeight:input', function(e)   
    {
        r_height = $(this).val()
        console.log('rangeHeight: ' + r_height)
        r_width = parseInt($(this).closest('.blockEntry')[0].children[0].children[1].innerText)

        r_flaeche = (r_width * r_height) / 10000

        $(this).prev()[0].innerHTML = r_height + ' cm'       

        var html_flaeche =  '<div class="block">' +        
                                '<div class="blockIcon">' +                                         
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-arrows-fullscreen" viewBox="0 0 16 16">' +
                                        '<path fill-rule="evenodd" d="M5.828 10.172a.5.5 0 0 0-.707 0l-4.096 4.096V11.5a.5.5 0 0 0-1 0v3.975a.5.5 0 0 0 .5.5H4.5a.5.5 0 0 0 0-1H1.732l4.096-4.096a.5.5 0 0 0 0-.707zm4.344 0a.5.5 0 0 1 .707 0l4.096 4.096V11.5a.5.5 0 1 1 1 0v3.975a.5.5 0 0 1-.5.5H11.5a.5.5 0 0 1 0-1h2.768l-4.096-4.096a.5.5 0 0 1 0-.707zm0-4.344a.5.5 0 0 0 .707 0l4.096-4.096V4.5a.5.5 0 1 0 1 0V.525a.5.5 0 0 0-.5-.5H11.5a.5.5 0 0 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 0 .707zm-4.344 0a.5.5 0 0 1-.707 0L1.025 1.732V4.5a.5.5 0 0 1-1 0V.525a.5.5 0 0 1 .5-.5H4.5a.5.5 0 0 1 0 1H1.732l4.096 4.096a.5.5 0 0 1 0 .707z"/>' +
                                    '</svg>' +
                                '</div>' +
                                '<div class="coordL">'+r_flaeche.toFixed(2)+' m²</div>' +
                            '</div>'        

        $(this).parent().parent().parent().next().empty()
        $(this).parent().parent().parent().next().append(html_flaeche)

        numPos = $(this).parent().parent().parent().parent().prev().find('.entryNumTxt')[0].innerHTML

        $('.zuschnittPos'+numPos+' .zuschnittBreite')[0].innerHTML = r_height
        $('.zuschnittPos'+numPos).css('height',r_height+'px')        

    })    

    $(document).on("input",'.rangeRadius:input', function(e)   
    {
        radius = $(this).val()
        console.log('rangeRadius: ' + radius)

        $(this).prev()[0].innerHTML = radius

        numPos = $(this).parent().parent().parent().parent().prev().find('.entryNumTxt')[0].innerHTML

        $('.zuschnittPos'+numPos).css('border-radius',radius+'px')
    })
        
    $(document).on("click",'#addZuschnittPos', function(e)   
    {   
        newPos = $('.posTable > .posTableEntry').length + 1
        
        console.log('Click ADD: ' + newPos)

        l = 50
        b = 50
        r = 0
        objSize = 2500 / 10000

        x_pos = 0
        y_pos = 0 
    
        posTable = $('.posTable')
        

        var posTableEntry = '<div class="posTableEntry posTableEntryHidden">' +
                                '<div class="entryNum">' +
                                    '<span class="entryNumTxt">'+newPos+'</span>' +
                                    '<div class="del_zuschnittPos">' +
                                        '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" class="bi bi-trash2-fill" viewBox="-2 -2 20 20">' +
                                        '<path d="M2.037 3.225A.703.703 0 0 1 2 3c0-1.105 2.686-2 6-2s6 .895 6 2a.702.702 0 0 1-.037.225l-1.684 10.104A2 2 0 0 1 10.305 15H5.694a2 2 0 0 1-1.973-1.671L2.037 3.225zm9.89-.69C10.966 2.214 9.578 2 8 2c-1.58 0-2.968.215-3.926.534-.477.16-.795.327-.975.466.18.14.498.307.975.466C5.032 3.786 6.42 4 8 4s2.967-.215 3.926-.534c.477-.16.795-.327.975-.466-.18-.14-.498-.307-.975-.466z"/>' +
                                        '</svg>' +
                                    '</div>' +
                                '</div>' +
                                '<div class="entryBlock">'+   
                                    '<div class="blockEntry">'  +
                                        '<div class="block blockHeader">' +
                                            // '<div class="coordR">L </div>' +
                                            '<div class="blockIcon">' + 
                                                '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" class="bi bi-rulers" viewBox="0 0 16 16">' +
                                                    '<path d="M1 0a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5v-1H2v-1h4v-1H4v-1h2v-1H2v-1h4V9H4V8h2V7H2V6h4V2h1v4h1V4h1v2h1V2h1v4h1V4h1v2h1V2h1v4h1V1a1 1 0 0 0-1-1H1z"/>' +
                                                '</svg>' +                                  
                                            '</div>' +            
                                            '<div class="coordDim">' +
                                                '<div class="coordDimVal">'+ l + ' cm' + '</div>' +
                                                '<input class="rangeWidth" step="10" type="range" min="0" max="'+(l+500)+'" value="'+l+'">' +
                                            '</div>'+
                                            '<div class="coordDim">' +
                                            '<div class="coordDimVal">'+ b + ' cm' + '</div>' +
                                                '<input class="rangeHeight" step="10" type="range" min="0" max="'+(b+500)+'" value="'+b+'">' +
                                            '</div>'+
                                            '<div class="coordDimR">' +
                                                '<div class="quarter-circle-bottom-right"></div>'+
                                                '<div class="quarter-circle-bottom-right-text">'+r+'</div>' +
                                                '<input class="rangeRadius" type="range" min="0" max="'+l+'" value="'+r+'">' +
                                            '</div>' +
                                        '</div>' +       
                                    '</div>' +
                                    '<div class="blockEntry">'  +
                                        '<div class="block">' +
                                            // '<div class="coordR">X</div>' +
                                            '<div class="blockIcon">' +                                         
                                                '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-arrows-fullscreen" viewBox="0 0 16 16">' +
                                                    '<path fill-rule="evenodd" d="M5.828 10.172a.5.5 0 0 0-.707 0l-4.096 4.096V11.5a.5.5 0 0 0-1 0v3.975a.5.5 0 0 0 .5.5H4.5a.5.5 0 0 0 0-1H1.732l4.096-4.096a.5.5 0 0 0 0-.707zm4.344 0a.5.5 0 0 1 .707 0l4.096 4.096V11.5a.5.5 0 1 1 1 0v3.975a.5.5 0 0 1-.5.5H11.5a.5.5 0 0 1 0-1h2.768l-4.096-4.096a.5.5 0 0 1 0-.707zm0-4.344a.5.5 0 0 0 .707 0l4.096-4.096V4.5a.5.5 0 1 0 1 0V.525a.5.5 0 0 0-.5-.5H11.5a.5.5 0 0 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 0 .707zm-4.344 0a.5.5 0 0 1-.707 0L1.025 1.732V4.5a.5.5 0 0 1-1 0V.525a.5.5 0 0 1 .5-.5H4.5a.5.5 0 0 1 0 1H1.732l4.096 4.096a.5.5 0 0 1 0 .707z"/>' +
                                                '</svg>' +
                                            '</div>' +
                                            '<div class="coordL">'+objSize.toFixed(2)+' m²</div>' +
                                        '</div>'+
                                    '</div>' +                                      
                                    '<div class="blockEntry">'  +
                                        '<div class="block x1">' +
                                            // '<div class="coordR">X</div>' +
                                            '<div class="blockIcon">' +                                         
                                                '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-up-left" viewBox="0 0 16 16">' +
                                                    '<path fill-rule="evenodd" d="M7.364 3.5a.5.5 0 0 1 .5-.5H14.5A1.5 1.5 0 0 1 16 4.5v10a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 3 14.5V7.864a.5.5 0 1 1 1 0V14.5a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 .5-.5v-10a.5.5 0 0 0-.5-.5H7.864a.5.5 0 0 1-.5-.5z"/>' +
                                                    '<path fill-rule="evenodd" d="M0 .5A.5.5 0 0 1 .5 0h5a.5.5 0 0 1 0 1H1.707l8.147 8.146a.5.5 0 0 1-.708.708L1 1.707V5.5a.5.5 0 0 1-1 0v-5z"/>' +
                                                '</svg>' +  
                                            '</div>' +
                                            '<div class="coordL">'+x_pos+' px</div>' +
                                            '<div class="coordL">'+y_pos+' px</div>'+
                                        '</div>'+
                                        '<div class="block x2">' + 
                                            // '<div class="coordR">Y</div>' +
                                            '<div class="blockIcon">' + 
                                                '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-up-right" viewBox="0 0 16 16">' +
                                                    '<path fill-rule="evenodd" d="M8.636 3.5a.5.5 0 0 0-.5-.5H1.5A1.5 1.5 0 0 0 0 4.5v10A1.5 1.5 0 0 0 1.5 16h10a1.5 1.5 0 0 0 1.5-1.5V7.864a.5.5 0 0 0-1 0V14.5a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h6.636a.5.5 0 0 0 .5-.5z"/>' +
                                                    '<path fill-rule="evenodd" d="M16 .5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793L6.146 9.146a.5.5 0 1 0 .708.708L15 1.707V5.5a.5.5 0 0 0 1 0v-5z"/>' +
                                                '</svg>' +
                                            '</div>' +
                                            '<div class="coordL">'+parseInt(x_pos+l)+' px</div>' +
                                            '<div class="coordL">'+parseInt(y_pos)+' px</div>' +
                                        '</div>' +
                                    '</div>' +                                                                                
                                    '<div class="blockEntry">'  +
                                        '<div class="block y1">' + 
                                            // '<div class="coordR">Y</div>' +
                                            '<div class="blockIcon">' + 
                                                '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-down-left" viewBox="0 0 16 16">' +
                                                    '<path fill-rule="evenodd" d="M7.364 12.5a.5.5 0 0 0 .5.5H14.5a1.5 1.5 0 0 0 1.5-1.5v-10A1.5 1.5 0 0 0 14.5 0h-10A1.5 1.5 0 0 0 3 1.5v6.636a.5.5 0 1 0 1 0V1.5a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 .5.5v10a.5.5 0 0 1-.5.5H7.864a.5.5 0 0 0-.5.5z"/>' +
                                                    '<path fill-rule="evenodd" d="M0 15.5a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 0-1H1.707l8.147-8.146a.5.5 0 0 0-.708-.708L1 14.293V10.5a.5.5 0 0 0-1 0v5z"/>' +
                                                '</svg>' +
                                            '</div>' +
                                            '<div class="coordL">'+parseInt(x_pos)+' px</div>' +
                                            '<div class="coordL">'+parseInt(y_pos+b)+' px</div>' +
                                        '</div>' +
                                        '<div class="block y2">' + 
                                            // '<div class="coordR">Y</div>' +
                                            '<div class="blockIcon">' + 
                                                '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-box-arrow-down-right" viewBox="0 0 16 16">' +
                                                    '<path fill-rule="evenodd" d="M8.636 12.5a.5.5 0 0 1-.5.5H1.5A1.5 1.5 0 0 1 0 11.5v-10A1.5 1.5 0 0 1 1.5 0h10A1.5 1.5 0 0 1 13 1.5v6.636a.5.5 0 0 1-1 0V1.5a.5.5 0 0 0-.5-.5h-10a.5.5 0 0 0-.5.5v10a.5.5 0 0 0 .5.5h6.636a.5.5 0 0 1 .5.5z"/>' +
                                                    '<path fill-rule="evenodd" d="M16 15.5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1 0-1h3.793L6.146 6.854a.5.5 0 1 1 .708-.708L15 14.293V10.5a.5.5 0 0 1 1 0v5z"/>' +
                                                '</svg>' +
                                            '</div>' +
                                            '<div class="coordL">'+parseInt(x_pos+l)+' px</div>' +
                                            '<div class="coordL">'+parseInt(y_pos+b)+' px</div>' +
                                        '</div>' +
                                    '</div>' +                                                                                                                      
                                '</div>' +
                            '</div>'


        posTable.append(posTableEntry)

        //$('.posTable > .posTableEntry').last().css('transform','translateY(1500px)')

        setTimeout(
            function() 
            {
                console.log('waiting....')
                $('.posTable > .posTableEntry').last().css('transform','translateY(0px)')
                //$('.posTable > .posTableEntry').last().removeClass('posTableEntryHidden')                
            }, 
        500);
        
        //$('.posTable > .posTableEntry').last().css('transform','translateY(0px)')

        //$('.posTable > .posTableEntry').last().removeClass('posTableEntryHidden')     

        setTimeout(
            function() 
            {
                $([document.documentElement, document.body, document.getElementById('offerteZuschnittRightColumn')]).animate(
                    {
                        scrollTop: $(".posTable > .posTableEntry").last().offset().top
                    }, 500);
            }, 
        1250);


        pos.laenge.value = l
        pos.breite.value = b
        pos.radius.value = r
        pos.x_pos.value = x_pos
        pos.y_pos.value = y_pos

        async_DBMODULE.addOffertzuschnittPos(58, newPos, pos)
        
        // $('.posTable > .posTableEntry').last().css('top','-1500px')
        // $('.posTable > .posTableEntry').last().css('top','0px')

        setTimeout(
            function() 
            {
                drawBoard(0,58)
            }, 
        1800);      

        
    })    

    $(document).on("click",'.del_zuschnittPos', function(e)   
    {
        numPos = $(this).prev()[0].innerText
        console.log('Click DEL: ' + numPos)

        async_DBMODULE.deleteOffertzuschnittPos(58, numPos)

        drawBoard(1,58)
    })
    

    //$("#zuschnittPos").draggable() = function() { jquery_ui.draggable()};  

    $(document).on("focusout",'.edit_offert_zuschnitt_laenge:input', function(e)   
    {
        var f = $('input[name=masstab]:checked').val()
        var l = parseInt($(this).val())
        l1 = l + 1
        l10 = l + 10

        console.log('laenge focus out: ' + $(this).val())
        // $('.board-item').css('height',l10+'px')
        if (f == 11)
        {
            $('.offertMaterialflaeche').css('height',l+'px')
        }
        else
        {
            $('.offertMaterialflaeche').css('height',(l*2)+'px')
        }        
    })
    
    $(document).on("focusout",'.edit_offert_zuschnitt_breite:input', function(e)   
    {
        var f = $('input[name=masstab]:checked').val()
        var b = parseInt($(this).val())
        b1 = b + 1
        b10 = b + 10        

        console.log('breite focus out:  ' + $(this).val())
        //$('.board-item').css('width',b+'px')
        // $('.board-item').css('max-width',(b10-400)+'px')
        if (f == 11)
        {
            $('.offertMaterialflaeche').css('width',b+'px')     
        }
        else
        {
            $('.offertMaterialflaeche').css('width',(b*2)+'px')     
        }
    })

    // $(document).on("focusout",'.edit_offert_zuschnitt_laenge:input', function(e)   
    // {
    //     var l = parseInt($(this).val())
    //     l1 = l + 1
    //     l10 = l + 10

    //     c = $(".offerteZuschnittContainer")

    //     screenHeight = parseInt(c.clientHeight) 
    //     screenWidth = parseInt(c.clientWidth) 

    //     newHeight = parseInt(c.clientHeight) - 250
    //     newWidth = parseInt(c.clientWidth) - 500            

    //     console.log('laenge focus out: ' + $(this).val())
    //     $('.board-item').css('height',screenHeight+'px')
    //     $('.board-item').css('max-height',screenHeight+'px')
    //     $('.offertMaterialflaeche').css('height',newHeight+'px')
    //     $('.offertMaterialflaeche').css('max-height',newHeight+'px')
    // })
    
    // $(document).on("focusout",'.edit_offert_zuschnitt_breite:input', function(e)   
    // {
    //     var b = parseInt($(this).val())
    //     b1 = b + 1
    //     b10 = b + 10        


    //     c = $(".offerteZuschnittContainer")

    //     screenHeight = parseInt(c.clientHeight) 
    //     screenWidth = parseInt(c.clientWidth) 

    //     newHeight = parseInt(c.clientHeight) - 250
    //     newWidth = parseInt(c.clientWidth) - 500                

    //     console.log('breite focus out:  ' + $(this).val())
    //     $('.board-item').css('width',screenWidth+'px')
    //     $('.board-item').css('max-width',screenWidth+'px')
    //     $('.offertMaterialflaeche').css('width',newWidth+'px')     
    //     $('.offertMaterialflaeche').css('max-width',newWidth+'px')     
    // })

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
            $(this).css('box-shadow','4px 4px 4px 0px rgba(1,1,1,0.5)')
            $(this).css('background-color','rgba(1,1,1,0.2)')
        
        })

        $('.offertMaterialflaeche > #zuschnittPos').each(function() 
        {
            $(this).css('background-color','rgba(1,1,1,0.8)')
        })

        var num = $(this)[0].children[0].innerText

        $('.zuschnittPos'+num).css('background-color','rgba(193, 162, 27, 0.51)')
        
        $(this).css('box-shadow','4px 4px 4px 0px rgba(255, 255, 255, 0.5)')        
        $(this).css('background-color','rgba(1,1,1,0.6)')
        
    })

})