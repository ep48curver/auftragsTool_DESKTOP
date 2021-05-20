window.$ = window.jQuery = require('../../js/jquery.min.js');

console.log('init kundenWindow...');

const {ipcRenderer, ipcMain} = require('electron')


require('../../js/menu')
require('../../js/ipc')

var DateTimePicker = require('../../js/date-time-picker.min.js')

var connectToDB = require('../../js/modules/db/db');
var db = connectToDB();


require('../objects/kunde');
require('../objects/adresse');



var o_kunde = initKunde();
createForm(o_kunde);



var windowTitle = $('#edit_sidebar .inner h2');

ipcRenderer.on('empty-input-fields-kunde', (event, arg) => 
{
    console.log('kundenWindows.js ---- ipc.ON empty-input-fields-kunde');

    windowTitle.html('Kunden hinzufügen');
    
    /*
    iF_kz_aktuell.val("");
    */


    $('#addKunde').show();
    $('#saveKunde').hide();


}); // empty-input-fields

ipcRenderer.on('fill-input-fields-kunde', (event, arg) => 
{
    // arg = row    
    console.log('kundenWindows.js ---- ipc.ON fill-input-fields-kunde');
    //console.log('arg[0]: ' + arg[0].UID);
    windowTitle.html('Kontaktdaten: '  + arg[0].NACHNAME + ' ' + arg[0].VORNAME);

    $(".email_row1").css("display","none")
    $(".p_email1_art").empty()
    $(".p_email1_email").empty()
    $(".email_row2").css("display","none")
    $(".p_email2_art").empty()
    $(".p_email2_email").empty()    
    $(".email_row3").css("display","none")
    $(".p_email3_art").empty()
    $(".p_email3_email").empty()    
    $(".email_row4").css("display","none")
    $(".p_email4_art").empty()
    $(".p_email4_email").empty()    

    $(".telefon_row1").css("display","none")
    $(".p_telefon1_art").empty()
    $(".p_telefon1_nummer").empty()
    $(".telefon_row2").css("display","none")
    $(".p_telefon2_art").empty()
    $(".p_telefon2_nummer").empty()    
    $(".telefon_row3").css("display","none")
    $(".p_telefon3_art").empty()
    $(".p_telefon3_nummer").empty()    
    $(".telefon_row4").css("display","none")
    $(".p_telefon4_art").empty()
    $(".p_telefon4_nummer").empty()       

    var arr_arten
    var arr_emails

    var x

    if (arg[0].EMAILS != null)
    {           
        arr_arten  = arg[0].EMAILS_ARTEN.split(",") 
        arr_emails = arg[0].EMAILS.split(",")

        console.log('arten Length: ' + arr_arten.length)
        console.log('Length: ' + arr_emails.length)

        x=1
        for (let e of arr_emails)
        {
//            $(".p_email"+x+"_art").empty()
//            $(".p_email"+x+"_email").empty()
            $(".email_row"+x).css("display","block")

            $(".p_email"+x+"_art").append(arr_arten[x-1])
            $(".p_email"+x+"_email").append(arr_emails[x-1])            

            x=x+1
        }

    }

    var arr_tel_arten
    var arr_tel_nummern

    x = 0

    if (arg[0].TELEFONNUMMERN != null)
    {           
        arr_tel_arten  = arg[0].TELEFON_ARTEN.split(",") 
        arr_tel_nummern = arg[0].TELEFONNUMMERN.split(",")

        console.log('arten Length: ' + arr_tel_arten.length)
        console.log('Length: ' + arr_tel_nummern.length)

        x=1
        for (let e of arr_tel_nummern)
        {
//            $(".p_email"+x+"_art").empty()
//            $(".p_email"+x+"_email").empty()
            $(".telefon_row"+x).css("display","block")

            $(".p_telefon"+x+"_art").append(arr_tel_arten[x-1])
            $(".p_telefon"+x+"_nummer").append(arr_tel_nummern[x-1])            

            x=x+1
        }

    }    
    

    

    // var p_email2_art = $(".p_email2_art")
    // var p_email2_email = $(".p_email2_email")
    // var p_email3_art = $(".p_email3_art")
    // var p_email3_email = $(".p_email3_email")
    // var p_email4_art = $(".p_email4_art")
    // var p_email4_email = $(".p_email4_email")      

    var tmp
    var val
    
    $.each(o_kunde, function(i,v) {

      //console.log(i + ' ' + v.value + ' ' + v.type)

      tmp = ""
      val = ""

      if (i != 'uid')
      {
        tmp = $('#'+i);

        switch (i)
        {        
          case 'uid': val = arg[0].UID; tmp.val(val); break;
          case 'google_guid': val = arg[0].GOOGLE_GUID; tmp.val(val); break;
          case 'kundennummer': val = arg[0].KUNDENNUMMER; tmp.val(val); break;
          case 'organisation': val = arg[0].ORGANISATION; tmp.val(val); break;
          case 'name': val = arg[0].NAME; tmp.val(val); break;
          case 'name_prefix': val = arg[0].NAME_PREFIX; tmp.val(val); break;
          case 'vorname': val = arg[0].VORNAME; tmp.val(val); break;
          case 'nachname': val = arg[0].NACHNAME; tmp.val(val); break;
          case 'name_suffix': val = arg[0].NAME_SUFFIX; tmp.val(val); break;
          case 'notizen': val = arg[0].NOTIZEN; tmp.val(val); break;
          case 'group_membership': val = arg[0].GROUP_MEMBERSHIP; tmp.val(val); break;

          default:      
            break;

        }

      }

    })
    
});


function createForm(p_obj)
{
    console.log('---CREATE FORM----');
    console.log(p_obj);

    var formDiv = $('#edit_kunde .inner_formDiv');
    formDiv.empty();
    var v_field;      

    $.each(p_obj, function(i,v) {

        //console.log(i + ' ' + v.value + ' ' + v.type)

        if (i != 'uid')
        {
            var str_input; 

            str_input = '<input type="'+v.type+'" class="form-control edit_kunde_field" id="'+i+'" name="'+i+'" disabled="disabled"/>'

            switch(v.type)
            {
                case "date": 
                case "text":
                case "number": 
                case "checkbox":
                        
                    v_field = '<div class="form-group field">' +
                                 '<label for="'+i+'">'+v.label+'</label>' +
                                 str_input + 
                               '</div>'

                
                break;

                case "datetime": 
                    
                break;



            }

            //console.log('F ' + v_field);

            formDiv.append(v_field);

            console.log('I: ' + i + ' -- value: ' + v.value + ' --type: ' + v.type)
        }

    })




}



jQuery(document).ready(function($)
{
    var sql_insert_fields = "";
    var i = 0;

    //createForm(o_kunde);

    /*
    $(document).on('click','#addKunde', function (event)     
    {     
        let form_data = new Array();    
      
        //if (!validateInputArtikel())
          //return;        
          

        sql_insert_fields = "";
        i = 0;

         $.each(o_kunde, function(i,v) {

            console.log(i + ' ' + v.value + ' ' + v.type)

            if (i != 'uid')
            {            
                var val = $('#edit_kunde #' + i).val();
                console.log('value for '+ i +': ' + val);

                form_data.push(val);

                // create insert string for statement
                sql_insert_fields = sql_insert_fields + i;
                if (i>0)
                    sql_insert_fields = sql_insert_fields + ', ';
            }   
    
            i++;
        })      

        
        console.log('sqlINSERT: ' + sql_insert_fields);

        console.log('form_data: ' + form_data);
    });
    */


});