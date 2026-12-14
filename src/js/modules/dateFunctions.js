function mydate()
{
    document.getElementById("dt").hidden=false;
    document.getElementById("ndt").hidden=true;
}

function formatDateforDB(pDateFromForm)
{
    var rc = ""
    var d = new Date(pDateFromForm)
    var month = d.getMonth()+1

    if (isNaN(month))
    {     
        rc = ''     
    }
    else
    {
        var day = d.getDate()
        rc = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + d.getFullYear()
        console.log('rc: ' + rc)
    }

    return rc
}

function formatDateNewFormatForDateField(d)
{
    var year = '20' + d.toString().substring(0,2)
    var month = d.toString().substring(2,4)
    var day = d.toString().substring(4,6)
    var chr_date = ''

    try
    {            
        chr_date = year + '-' + month + '-' + day     
    }
    catch(e)
    {
        console.log('Fehler formatDateNewFormatForDateField: ' + e)
    }

    return chr_date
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

function CheckFor2Dots(value, elementName) 
{
    console.log('CheckFor2Dots')

    if (value != null || value != '') 
    {
        var s
        var str = value.toString();

        if (str.indexOf('.', str.indexOf('.') + 1) != -1) 
        {                     
            s = str.split('.')

            p2 = String(s[2])
           
            if (p2.length == 2)
            {                
                j = '20' + p2
                $('.'+elementName).val(pad(s[0],2) + '.' + pad(s[1],2) + '.' + j)

                return 1
            }
            else
            {
                return 0
            }
            
        }
        else
        {
            return 0
        }
    }
    else
    {
        return 0
    }    
}

function CheckForOneDot(value, elementName) 
{
    console.log('CheckForOneDot')

    if (value != null || value != '') 
    {
        var str = value.toString();

        if (str.indexOf('.') != -1) 
        {
            if (str.length < 6)
            {
                sp = value.split('.')

                $('.'+elementName).val(pad(sp[0],2) + '.' + pad(sp[1],2) + '.2021')
                console.log('one dot blur append .2021')
                
                return 1
            }
            else
            {
                return 0
            }
        }
        else
        {
            return 0
        }
    }

    return 0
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

        $("."+className+"Text")[0].value=pad(dt,2)+"."+pad(mn,2)+"."+yy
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

function getWeekday(p_date) // format dd.mm.yyyy
{
    var str = String(p_date)
    var split = str.split('.')

    var new_date = split[2] + '-' + split[1] + '-' + split[0]

    var d = new Date(new_date).getDay()

    var day 

    switch(d)
    {
        // Sonntag
        case 0: day = 'So'; break; 
        case 1: day = 'Mo'; break; 
        case 2: day = 'Di'; break; 
        case 3: day = 'Mi'; break; 
        case 4: day = 'Do'; break; 
        case 5: day = 'Fr'; break; 
        case 6: day = 'Sa'; break; 

        default: day = ''; break;
    }

    return day
}

function pad (str, max) 
{
    str = str.toString();
    return str.length < max ? pad("0" + str, max) : str;
}

function getWeekNumber(d) 
{
    // Copy date so don't modify original
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    // Set to nearest Thursday: current date + 4 - current day number
    // Make Sunday's day number 7
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7));
    // Get first day of year
    var yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
    // Calculate full weeks to nearest Thursday
    var weekNo = Math.ceil(( ( (d - yearStart) / 86400000) + 1)/7);
    // Return array of year and week number
    return [d.getUTCFullYear(), weekNo];
}

function getDefaultDateFormat(p_date)
{
    const date = new Date(p_date);

    const yy = String(date.getFullYear()).slice(-2);
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");

    const weekdays = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
    const day = weekdays[date.getDay()];

    const result = `${yy}${mm}${dd}, ${day}`;

    //console.log(result); // 260422, Wed.
    return result
}