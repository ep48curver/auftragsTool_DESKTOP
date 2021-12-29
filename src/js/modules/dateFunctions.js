function mydate()
{
    document.getElementById("dt").hidden=false;
    document.getElementById("ndt").hidden=true;
}

function formatDateForDateField(d)
{
    var parts = d.split('.')
    var chr_date = ''

    try
    {            
        chr_date = parts[2] + '-' + parts[1].toString().padStart(2,'0') + '-' + parts[0].toString().padStart(2,'0')       
    }
    catch(e)
    {
        console.log('Fehler formatDateForDateField: ' + e)
    }

    return chr_date
}

function formatDateDDMMYYYY(className) //function mydate1()
{
    console.log('formatDateDDMMYYYY ----- with ClassName: ' + className)

    try 
    {
        var dField = $("."+className)
        var tField = $("."+className+"Text")       
        
        d=new Date($("."+className)[0].value);

        dt=d.getDate();
        mn=d.getMonth();
        mn++;
        yy=d.getFullYear();

        //alert(dt+"."+mn+"."+yy)

        $("."+className+"Text")[0].value=dt+"."+mn+"."+yy
        $("."+className+"Text")[0].hidden=false;

        $("."+className)[0].hidden=false;
    }
    catch(e)
    {
        console.log('formatDateFehler: ' + e)

        // d=new Date($("."+className).value);

        // dt=d.getDate();
        // mn=d.getMonth();
        // mn++;
        // yy=d.getFullYear();

        // //alert(dt+"."+mn+"."+yy)

        // $("."+className+"Text").value=dt+"."+mn+"."+yy
        // $("."+className+"Text").hidden=false;

        // $("."+className).hidden=false;
    }
}