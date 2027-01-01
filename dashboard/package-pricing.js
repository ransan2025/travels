/* RanSan Travels — private holiday pricing, catalogue drafts and marketing exports.
   No supplier costs are written to public Tour_Package rows. */
(function (root) {
    "use strict";
    const SITE="https://travels.ransangroups.com/#package";
    const PHONE="+91 81486 10567";
    const EMAIL="support@ransantravels.com";
    const TERMS="50% advance to block hotels and services; remaining 50% due 7 days before travel.";
    const FARE="*Excluding airfare/train fares. Subject to availability and final confirmation.";
    const CONTACTS=[
        "Porur, Chennai: 16/6, Star Illam, Ramakrishna 1st Cross Street, Porur, Chennai 600116",
        "Mumbai: Shop No 1, Shivagami Nagar Colony, Orlem, Malad West, Mumbai 400064"
    ];
    const templates=[
        {id:"ooty",name:"Ooty & Coonoor Weekend Escape",city:"Ooty",days:3,nights:2,people:2,theme:"Family",pickup:"Coimbatore railway station/airport",route:"Chennai – Coimbatore – Ooty – Coonoor – Coimbatore",highlights:["Nilgiri hill views","Ooty lake and gardens","Coonoor sightseeing","Private AC sedan"],
            overview:"A relaxed Nilgiri weekend for Chennai couples and families, with a hill-station stay and private transfers from Coimbatore.",
            plan:["Arrive in Coimbatore; private transfer to Ooty; hotel check-in and leisure.","Ooty and Coonoor sightseeing; visit selected gardens and viewpoints, subject to opening hours.","Breakfast, hotel check-out and private transfer to Coimbatore for onward travel."],
            included:["2 nights in a 3-star hotel with breakfast","Private AC sedan for 2 adults","Coimbatore pickup/drop and listed sightseeing","Toll and parking for included cab route"],
            excluded:["Airfare/train fares","Meals other than breakfast","Entry tickets and optional activities","Personal expenses and any extra tax not included in final quote"]},
        {id:"munnar",name:"Munnar & Alleppey Houseboat Special",city:"Munnar",days:4,nights:3,people:2,theme:"Honeymoon",pickup:"Kochi airport/railway station",route:"Chennai – Kochi – Munnar – Alleppey – Kochi",highlights:["Munnar tea hills","3-star resort","Private deluxe houseboat","Kochi private transfers"],
            overview:"A hill-station and backwater escape for couples, with two resort nights in Munnar and a private houseboat night in Alleppey.",
            plan:["Arrive at Kochi; private transfer to Munnar; check in and relax.","Munnar sightseeing including tea landscapes and selected viewpoints.","Transfer to Alleppey and board private deluxe houseboat; meals as per houseboat plan.","Disembark after breakfast; private transfer to Kochi for onward travel."],
            included:["2 nights in a 3-star Munnar resort with breakfast","1 night deluxe private houseboat with listed meals","4-day private AC cab from/to Kochi","Toll and parking for included cab route"],
            excluded:["Airfare/train fares","Resort meals beyond breakfast","Entry tickets, optional activities and personal expenses","Any extra tax not included in final quote"]},
        {id:"tirupati",name:"Tirupati Darshan & Local Temple Tour",city:"Tirupati",days:2,nights:1,people:4,theme:"Pilgrimage",pickup:"Chennai airport/central railway station",route:"Chennai – Tirupati – Tirumala – Padmavathi Temple – Chennai",highlights:["Tirumala pilgrimage assistance","Padmavathi Temple","Private Innova/Ertiga","2 hotel rooms"],
            overview:"A family pilgrimage with private transport from Chennai and assistance planning temple visits. Darshan is subject to official TTD slot availability; no VIP or priority access is guaranteed.",
            plan:["Pickup in Chennai; travel to Tirupati; hotel check-in and local temple visit as time permits.","Tirumala darshan subject to confirmed slots; Padmavathi Temple if time permits; return to Chennai."],
            included:["1 night in a 3-star hotel: 2 rooms with breakfast","Private AC Innova/Ertiga for four adults","Round-trip cab, interstate permit, toll and parking on specified route"],
            excluded:["Airfare/train fares","TTD Special Entry Darshan tickets at actual cost and disclosed service fee; subject to availability","Meals beyond breakfast, entry charges and personal expenses","Any extra tax not included in final quote"]},
        {id:"kodaikanal",name:"Kodaikanal – Princess of Hill Stations",city:"Kodaikanal",days:3,nights:2,people:2,theme:"Family",pickup:"Kodai Road railway station",route:"Chennai – Madurai/Kodai Road – Kodaikanal – return",highlights:["Coaker's Walk","Pillar Rocks and Pine Forest","Kodaikanal Lake","Private cab"],
            overview:"A scenic hill retreat with two nights in Kodaikanal and private pickup and drop at Kodai Road. Madurai pickup can be quoted separately.",
            plan:["Arrive at Kodai Road; private transfer to Kodaikanal; check in.","Sightseeing: Coaker's Walk, Pillar Rocks, Pine Forest and Kodaikanal Lake as conditions permit.","Breakfast, check-out and return to Kodai Road for onward travel."],
            included:["2 nights in a 3-star hotel with breakfast","Private cab to/from Kodai Road and specified sightseeing","Toll and parking for included route"],
            excluded:["Airfare/train fares","Madurai pickup upgrade if required","Boating, entry tickets and meals beyond breakfast","Personal expenses and any extra tax not included in final quote"]},
        {id:"goa",name:"Goa Beach & Leisure Getaway",city:"Goa",days:4,nights:3,people:2,theme:"Beach",pickup:"Goa airport",route:"Chennai/Mumbai – Goa – North & South Goa – return",highlights:["Calangute/Baga stay","North Goa sightseeing","South Goa sightseeing","Private airport transfers"],
            overview:"A four-day beach and leisure escape for couples with a three-night hotel stay near Calangute/Baga and dedicated private sightseeing days.",
            plan:["Arrive at Goa airport; private transfer to hotel and leisure.","Full-day North Goa sightseeing by private cab.","Full-day South Goa sightseeing by private cab.","Breakfast, check-out and private airport transfer."],
            included:["3 nights in a 3-star hotel near Calangute/Baga with breakfast","Private airport pickup and drop","One full day each of North and South Goa private sightseeing","Toll and parking for included route"],
            excluded:["Airfare/train fares","Water sports, cruise and entry tickets","Meals beyond breakfast and personal expenses","Any extra tax not included in final quote"]}
    ];
    const coverSamples={"ooty": {"image": "https://upload.wikimedia.org/wikipedia/commons/a/a0/Tea_Garden_OOTY.jpg", "source": "https://commons.wikimedia.org/wiki/File:Tea_Garden_OOTY.jpg", "credit": "santhoshkumar.gunda · CC BY-SA 4.0"}, "munnar": {"image": "https://upload.wikimedia.org/wikipedia/commons/0/01/Tea_Plantation-Munnar.jpg", "source": "https://commons.wikimedia.org/wiki/File:Tea_Plantation-Munnar.jpg", "credit": "Udayasree · CC BY 3.0"}, "tirupati": {"image": "https://upload.wikimedia.org/wikipedia/commons/4/4b/Tirumala_Tirupathi.jpg", "source": "https://commons.wikimedia.org/wiki/File:Tirumala_Tirupathi.jpg", "credit": "Vanditha 0806 · CC0"}, "kodaikanal": {"image": "https://upload.wikimedia.org/wikipedia/commons/5/5a/Kodaikanal_Lake%2C_Tamil_Nadu.jpg", "source": "https://commons.wikimedia.org/wiki/File:Kodaikanal_Lake%2C_Tamil_Nadu.jpg", "credit": "Sinash · CC BY-SA 4.0"}, "goa": {"image": "https://upload.wikimedia.org/wikipedia/commons/0/07/Calangute_Beach%2C_Goa.jpg", "source": "https://commons.wikimedia.org/wiki/File:Calangute_Beach%2C_Goa.jpg", "credit": "Arulvallavan · CC BY-SA 4.0"}};
    const money=n=>"₹"+Number(n).toLocaleString("en-IN",{maximumFractionDigits:2});
    const basis=t=>t.people===2?"per couple (2 adults)":"for "+t.people+" adults";
    const duration=t=>t.days+"D / "+t.nights+"N";
    const defaultDraft=(t,seeds)=>({...seeds[t.id],image:""});
    const nonnegative=v=>Number.isFinite(Number(v))&&Number(v)>=0;
    function calculate(d) {
        if(!["hotel","cab","addons","markup","override"].every(k=>String(d[k]).trim()!==""&&nonnegative(d[k]))) throw Error("Enter valid non-negative numbers in all pricing fields.");
        const net=Number(d.hotel)+Number(d.cab)+Number(d.addons);
        if(net<=0)throw Error("Total net cost must be greater than zero.");
        if(Number(d.markup)>1000)throw Error("Markup cannot exceed 1000%.");
        const target=net*Number(d.markup)/100;
        const rounded=Math.max(499,Math.round((net+target+1)/500)*500-1);
        const price=Number(d.override)>0?Number(d.override):rounded;
        if(!Number.isSafeInteger(price)||price<=0)throw Error("Enter a positive whole-rupee price override, or 0 for calculated price.");
        return {net,target,rounded,price,profit:price-net,actualMarkup:(price-net)/net*100};
    }
    const xml=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
    const safeImage=value=>{
        const s=String(value||"").trim();
        if(/^asset\/travel\/[\w./-]+$/i.test(s)&&!s.includes(".."))return s;
        if(!/^https:\/\/[^\s"'<>]+$/i.test(s))return "";
        try{const u=new URL(s);return u.username||u.password||u.pathname==="/"?"":u.href;}catch(_){return "";}
    };
    function packageFields(t,d) {
        const c=calculate(d);
        return {
            Package_Name:t.name,City:t.city,Amount:String(c.price),Days:String(t.days)+"D",Nights:String(t.nights)+"N",
            People:String(t.people),Description:t.overview+" "+FARE,Image:safeImage(d.image),
            Includes:t.included.join(", "),Rating:"",Popular:"No",Badge:"Group price",Theme:t.theme,Pickup:t.pickup,
            Status:"Hide",WhatsApp_Message:"Hi RanSan Travels, I am interested in "+t.name+" ("+duration(t)+"). Please confirm the dates and final quotation.",
            Gallery:"",Itinerary:t.plan.join(" | "),Included:t.included.join(" | "),Excluded:t.excluded.join(" | "),
            AI_Highlights:t.highlights.join(" | "),Old_Price:"",Slots_Left:"",Weekly_Booked:"",Offer_Ends:"",Package_Type:"Domestic"
        };
    }

    /* Minimal standards-compliant ZIP writer for the browser-generated OOXML files.
       Store entries without compression: no CDN, macro, server or third-party upload. */
    const enc=new TextEncoder();
    const crcTable=Uint32Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
    function crc(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
    function header(size){const b=new Uint8Array(size),v=new DataView(b.buffer);return {b,u16:(at,n)=>v.setUint16(at,n,true),u32:(at,n)=>v.setUint32(at,n,true)};}
    function zip(files) {
        const local=[],central=[];let offset=0,centralSize=0;
        for(const [name,content] of Object.entries(files)){
            const n=enc.encode(name),b=typeof content==="string"?enc.encode(content):content,checksum=crc(b);
            const l=header(30);l.u32(0,0x04034b50);l.u16(4,20);l.u16(6,0x0800);l.u16(12,33);l.u32(14,checksum);l.u32(18,b.length);l.u32(22,b.length);l.u16(26,n.length);
            local.push(l.b,n,b);
            const c=header(46);c.u32(0,0x02014b50);c.u16(4,20);c.u16(6,20);c.u16(8,0x0800);c.u16(14,33);c.u32(16,checksum);c.u32(20,b.length);c.u32(24,b.length);c.u16(28,n.length);c.u32(42,offset);
            central.push(c.b,n);centralSize+=46+n.length;offset+=30+n.length+b.length;
        }
        const end=header(22),count=Object.keys(files).length;
        end.u32(0,0x06054b50);end.u16(8,count);end.u16(10,count);end.u32(12,centralSize);end.u32(16,offset);
        return new Blob([...local,...central,end.b],{type:"application/zip"});
    }
    const REL="http://schemas.openxmlformats.org/package/2006/relationships";
    const OFFICE="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    const TYPES="http://schemas.openxmlformats.org/package/2006/content-types";
    const X="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
    const DECL='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    function workbook(drafts) {
        const heads=["Package Name & Duration","B2B Hotel Cost","Private Cab + Sightseeing + Toll/Parking","Meals / Houseboat / Entry Add-ons","Total Net Cost","Target Profit (markup)","Final Customer Price","Markup % of Net","Manual Price (0 = formula)","Actual Profit","Price Basis"];
        const tcell=(ref,v,s=0)=>'<c r="'+ref+'" s="'+s+'" t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>';
        const ncell=(ref,v,s=0,f="")=>'<c r="'+ref+'" s="'+s+'">'+(f?'<f>'+xml(f)+'</f>':'')+'<v>'+v+'</v></c>';
        const columns="ABCDEFGHIJK";
        const rows=['<row r="1" ht="36" customHeight="1">'+heads.map((h,i)=>tcell(columns[i]+"1",h,1)).join("")+'</row>'];
        templates.forEach((t,i)=>{
            const row=i+2,d=drafts[t.id],c=calculate(d),r=String(row);
            rows.push('<row r="'+r+'" ht="31" customHeight="1">'+[
                tcell("A"+r,t.name+" ("+duration(t)+")",2),ncell("B"+r,Number(d.hotel),3),ncell("C"+r,Number(d.cab),3),ncell("D"+r,Number(d.addons),3),
                ncell("E"+r,c.net,4,"SUM(B"+r+":D"+r+")"),
                ncell("F"+r,c.target,4,"E"+r+"*H"+r),
                ncell("G"+r,c.price,5,"IF(I"+r+">0,I"+r+",IF(E"+r+"<=0,0,MAX(499,ROUND((E"+r+"+F"+r+"+1)/500,0)*500-1)))"),
                ncell("H"+r,Number(d.markup)/100,6),ncell("I"+r,Number(d.override),3),
                ncell("J"+r,c.profit,4,"G"+r+"-E"+r),tcell("K"+r,basis(t),2)
            ].join("")+'</row>');
        });
        rows.push('<row r="8">'+tcell("A8","Sample supplier-cost assumptions; confirm before selling. Blue cells are editable. Markup is calculated on net cost. Prices round to the nearest 499/999; an override takes priority.",2)+'</row>');
        rows.push('<row r="9">'+tcell("A9","Goa uses the supplied ₹14,799 override; G is the selected selling price. Airfare/train fares are excluded. Final price may differ from an 18% markup after rounding.",2)+'</row>');
        const files={
            "[Content_Types].xml":DECL+'<Types xmlns="'+TYPES+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
            "_rels/.rels":DECL+'<Relationships xmlns="'+REL+'"><Relationship Id="rId1" Type="'+OFFICE+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
            "xl/workbook.xml":DECL+'<workbook xmlns="'+X+'" xmlns:r="'+OFFICE+'"><sheets><sheet name="Domestic Pricing" sheetId="1" r:id="rId1"/></sheets><calcPr calcId="191029" calcMode="auto" fullCalcOnLoad="1"/></workbook>',
            "xl/_rels/workbook.xml.rels":DECL+'<Relationships xmlns="'+REL+'"><Relationship Id="rId1" Type="'+OFFICE+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+OFFICE+'/styles" Target="styles.xml"/></Relationships>',
            "xl/worksheets/sheet1.xml":DECL+'<worksheet xmlns="'+X+'"><dimension ref="A1:K9"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="16"/><cols>'+[43,18,27,25,17,17,21,15,20,17,22].map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join("")+'</cols><sheetData>'+rows.join("")+'</sheetData><mergeCells count="2"><mergeCell ref="A8:K8"/><mergeCell ref="A9:K9"/></mergeCells><pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/></worksheet>',
            "xl/styles.xml":DECL+'<styleSheet xmlns="'+X+'"><fonts count="4"><font><sz val="10"/><name val="Arial"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="10"/><name val="Arial"/></font><font><color rgb="FF1565C0"/><sz val="10"/><name val="Arial"/></font><font><b/><color rgb="FF065F46"/><sz val="10"/><name val="Arial"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF173550"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEFF6FF"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCFCE7"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="3" fontId="2" fillId="3" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="3" fillId="4" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="10" fontId="2" fillId="3" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
        };
        return zip(files);
    }
    function save(blob,name){
        const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    }
    function marketingText(drafts,formatOffer) {
        const icons={ooty:"🏔️",munnar:"🌿",tirupati:"🛕",kodaikanal:"🌄",goa:"🏖️"};
        const offers=templates.flatMap(t=>[
            icons[t.id]+" *"+t.name+"*",
            "🗓️ "+duration(t)+"  |  👥 "+basis(t),
            "💰 Starting from *"+money(calculate(drafts[t.id]).price)+"*",
            "✨ "+t.highlights.slice(0,3).join(" • "), ""
        ]);
        if(typeof formatOffer==="function"){
            const custom=formatOffer({offers:offers.join("\n"),phone:PHONE,packages_url:SITE});
            if(custom)return custom;
        }
        return ["✈️ *RANSAN TRAVELS*", "🌟 *5 Domestic Holiday Escapes*", "Plan your next getaway with family or loved ones!", "", ...offers,
            "✅ Private transport & stays as listed in each package.",
            "✈️🚆 Airfare/train fares excluded. Subject to availability and final quotation.",
            "📅 Reply with your travel dates, destination & traveller count.",
            "📍 Porur, Chennai • Mumbai",
            "📲 WhatsApp: "+PHONE,
            "🔗 "+SITE,
            "", "Reply STOP to opt out of promotional offers."].join("\n");
    }
    function offerRecipients(value) {
        const entries=String(value||"").split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean);
        if(!entries.length||entries.length>5)throw Error("Enter one to five opted-in recipients, one per line.");
        return [...new Set(entries.map(raw=>{
            if(!/^\+?[\d ()-]+$/.test(raw))throw Error("Enter valid WhatsApp numbers.");
            const digits=raw.replace(/\D/g,"");
            if(/^[6-9]\d{9}$/.test(digits))return "91"+digits;
            if(/^91[6-9]\d{9}$/.test(digits))return digits;
            if(raw.startsWith("+")&&/^[1-9]\d{7,14}$/.test(digits)&&!digits.startsWith("91"))return digits;
            throw Error("Use a valid Indian mobile or +country code for international numbers.");
        }))];
    }
    function flyerHtml(t,d) {
        const price=money(calculate(d).price),image=safeImage(d.image);
        if(!image)throw Error("Add a valid destination cover photo URL first.");
        const e=xml,li=arr=>arr.map(x=>"<li>"+e(x)+"</li>").join("");
        // All dynamic content escaped; no private pricing data included.
        return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(t.name)+' | RanSan Travels</title><style>'+
        'body{margin:0;background:#edf1f5;font:14px Arial,sans-serif;color:#183044}*{box-sizing:border-box}.tools{position:sticky;top:0;background:#173550;color:white;padding:12px;text-align:center;z-index:2}.tools button:disabled{opacity:.55;cursor:wait}.tools button{border:0;padding:11px 20px;border-radius:8px;background:#fff;color:#173550;font-weight:bold;cursor:pointer}.page{width:210mm;min-height:297mm;background:white;margin:18px auto;padding:13mm 15mm;box-shadow:0 6px 20px #0002}.brand{font-weight:bold;letter-spacing:1.4px;color:#087f83;margin-bottom:12px;font-size:14px}.photo{width:100%;height:65mm;object-fit:cover;border-radius:12px;background:#edf1f5}.price{font-size:27px;color:#087f83;font-weight:bold;margin:12px 0}.price small{font-size:13px;color:#183044}h1{font-size:27px;line-height:1.14;margin:12px 0 7px}h2{font-size:17px;margin:18px 0 8px;color:#087f83;border-bottom:1px solid #d9e6e7;padding-bottom:5px}p,li{line-height:1.42}ol,ul{padding-left:19px;margin:7px 0}li{margin-bottom:6px}.note{font-size:11px;color:#52667a}.foot{border-top:1px solid #d7e4e7;padding-top:10px;margin-top:15px;font-size:12px;color:#35566d}.highlights{background:#e7f5f4;border-radius:8px;padding:10px 12px;font-weight:bold;line-height:1.5}.page2{break-before:page;page-break-before:always}.contact{background:#173550;color:#fff;border-radius:9px;padding:15px;margin-top:12px}.contact p{margin:5px 0}.alert{padding:12px;background:#fff3cd;color:#805800;margin:10px 0}.photo-error{display:none}@page{size:A4;margin:0}@media print{body{background:white}.tools{display:none}.page{width:210mm;height:296mm;min-height:0;margin:0;padding:12mm 15mm;box-shadow:none;break-inside:avoid}.page2{break-before:page}.contact,.highlights{-webkit-print-color-adjust:exact;print-color-adjust:exact}}@media screen and (max-width:800px){.page{width:100%;min-height:0;margin:12px 0;padding:20px}.photo{height:auto;max-height:260px}}'+
        '</style></head><body><div class="tools"><button id="rsPrintButton" disabled onclick="window.print()">Print / Save as PDF</button> &nbsp; Select A4 · disable browser headers/footers</div>'+
        '<article class="page"><div class="brand">RANSAN TRAVELS &nbsp; · &nbsp; DOMESTIC HOLIDAYS</div><img class="photo" id="rsFlyerPhoto" src="'+e(new URL(image,root.location.href).href)+'" alt="Destination cover photo"><p id="rsPhotoWarning" class="alert photo-error">Cover photo could not load. Choose a working photo URL before printing.</p>'+
        '<h1>'+e(t.name)+'</h1><p><b>'+e(duration(t))+'</b> · '+e(t.route)+'</p><div class="price">Starting from '+e(price)+' <small>'+e(basis(t))+'</small></div><p class="note">'+e(FARE)+'</p>'+
        '<div class="highlights">'+t.highlights.map(e).join(" &nbsp; • &nbsp; ")+'</div><h2>Day-by-day itinerary</h2><ol>'+li(t.plan)+'</ol><p class="note">Suggested itinerary; timing and visits depend on travel dates, local conditions and operating hours.</p><div class="foot">WhatsApp '+e(PHONE)+' · '+e(EMAIL)+' · Page 1 of 2</div></article>'+
        '<article class="page page2"><div class="brand">RANSAN TRAVELS &nbsp; · &nbsp; YOUR HOLIDAY DETAILS</div><h1>'+e(t.name)+'</h1><h2>Included</h2><ul>'+li(t.included)+'</ul><h2>Not included</h2><ul>'+li(t.excluded)+'</ul><h2>Payment terms</h2><p>'+e(TERMS)+'</p><p>Booking is subject to confirmed availability and final quotation. Cancellation and refund terms depend on the confirmed supplier policy, which will be provided before payment.</p><div class="contact"><b>Contact RanSan Travels</b>'+CONTACTS.map(x=>'<p>'+e(x)+'</p>').join("")+'<p>WhatsApp / call: '+e(PHONE)+'<br>Email: '+e(EMAIL)+'</p><p>'+e(SITE)+'</p></div><div class="foot">'+e(FARE)+' · Page 2 of 2</div></article>'+
        '<script>(function(){var i=document.getElementById("rsFlyerPhoto"),b=document.getElementById("rsPrintButton");function bad(){document.getElementById("rsPhotoWarning").style.display="block";b.disabled=true;}function good(){b.disabled=false;}i.addEventListener("load",good);i.addEventListener("error",bad);if(i.complete){if(i.naturalWidth)good();else bad();}})();</script></body></html>';
    }
    async function photoJpeg(url){
        const response=await fetch(new URL(url,root.location.href).href,{mode:"cors",credentials:"same-origin"});
        if(!response.ok)throw Error("Could not load the cover photo.");
        const blob=await response.blob();if(!/^image\//i.test(blob.type)||blob.size>20*1024*1024)throw Error("Choose an image under 20 MB.");
        const img=await createImageBitmap(blob);
        const canvas=document.createElement("canvas");canvas.width=1200;canvas.height=460;
        const scale=Math.max(1200/img.width,460/img.height),w=img.width*scale,h=img.height*scale;
        canvas.getContext("2d").drawImage(img,(1200-w)/2,(460-h)/2,w,h);img.close();
        const jpg=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.88));
        if(!jpg)throw Error("Could not prepare cover photo.");
        return new Uint8Array(await jpg.arrayBuffer());
    }
    function wordDocument(t,d,photo){
        const W="http://schemas.openxmlformats.org/wordprocessingml/2006/main",
              A="http://schemas.openxmlformats.org/drawingml/2006/main",
              WP="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing",
              PIC="http://schemas.openxmlformats.org/drawingml/2006/picture";
        const p=(s,sz=22,bold=false,color="183044",after=90)=>'<w:p><w:pPr><w:spacing w:after="'+after+'" w:line="260" w:lineRule="auto"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>'+(bold?'<w:b/>':'')+'<w:color w:val="'+color+'"/><w:sz w:val="'+sz+'"/></w:rPr><w:t xml:space="preserve">'+xml(s)+'</w:t></w:r></w:p>';
        const h=s=>p(s,28,true,"087F83",105);
        let body=p("RANSAN TRAVELS  |  DOMESTIC HOLIDAYS",24,true,"087F83");
        body+='<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="5600000" cy="2146667"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="1" name="Destination cover"/><wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="'+PIC+'"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="cover.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="5600000" cy="2146667"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
        body+=p(t.name,40,true)+p(duration(t)+" | "+t.route,22,true)+p("Starting from "+money(calculate(d).price)+" "+basis(t),32,true,"087F83")+p(FARE,19)+p(t.highlights.join(" • "),21,true)+h("Day-by-day itinerary");
        t.plan.forEach((x,i)=>body+=p("Day "+(i+1)+": "+x,21));
        body+=p("Suggested itinerary; visits and timings depend on travel dates and local conditions.",18)+p("WhatsApp "+PHONE+" | "+EMAIL+" | Page 1 of 2",18);
        // Explicit page break in editable Word document.
        body+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>'+p("RANSAN TRAVELS  |  YOUR HOLIDAY DETAILS",24,true,"087F83")+p(t.name,34,true)+h("Included");
        t.included.forEach(x=>body+=p("• "+x,21));
        body+=h("Not included");t.excluded.forEach(x=>body+=p("• "+x,21));
        body+=h("Payment terms")+p(TERMS)+p("Booking is subject to confirmed availability and final quotation. Supplier cancellation and refund policy will be provided before payment.")+h("Contact RanSan Travels");
        CONTACTS.forEach(x=>body+=p(x,20));
        body+=p("WhatsApp / call: "+PHONE+" | "+EMAIL,20,true)+p(SITE,18)+p(FARE+" | Page 2 of 2",18);
        return zip({
            "[Content_Types].xml":DECL+'<Types xmlns="'+TYPES+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
            "_rels/.rels":DECL+'<Relationships xmlns="'+REL+'"><Relationship Id="rId1" Type="'+OFFICE+'/officeDocument" Target="word/document.xml"/></Relationships>',
            "word/_rels/document.xml.rels":DECL+'<Relationships xmlns="'+REL+'"><Relationship Id="rId1" Type="'+OFFICE+'/image" Target="media/cover.jpg"/></Relationships>',
            "word/document.xml":DECL+'<w:document xmlns:w="'+W+'" xmlns:r="'+OFFICE+'" xmlns:a="'+A+'" xmlns:wp="'+WP+'" xmlns:pic="'+PIC+'"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="950" w:right="1050" w:bottom="950" w:left="1050" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>',
            "word/media/cover.jpg":photo
        });
    }

    function mount(host,options){
        const seeds=options.pricingDefaults;
        if(!seeds || !templates.every(t=>seeds[t.id])){
            const warning=document.createElement("p");
            warning.className="ws-status";
            warning.textContent="Package pricing tools: update and redeploy WebsiteSettings.gs in the existing Apps Script deployment, then refresh. The original catalogue editor is still available.";
            host.append(warning);return;
        }
        const storageKey="rs-package-pricing-v1:"+options.env+":"+encodeURIComponent(options.user||"admin");
        let stored={};
        try{stored=JSON.parse(localStorage.getItem(storageKey)||"{}")||{};}catch(_){}
        const drafts=Object.fromEntries(templates.map(t=>{
            const saved=stored[t.id]||{},d=defaultDraft(t,seeds);
            for(const k of ["hotel","cab","addons","markup","override"])if(nonnegative(saved[k])&&String(saved[k]).trim()!=="")d[k]=Number(saved[k]);
            if(safeImage(saved.image))d.image=safeImage(saved.image);
            const existing=options.records.find(r=>r.fields.Package_Name===t.name);
            if(!d.image&&existing)d.image=safeImage(existing.fields.Image);
            return [t.id,d];
        }));
        let selected=templates[0];
        const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
        const button=(label,fn,cls="ws-secondary")=>{const b=el("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;};
        const panel=el("details","ws-pricing-panel"), summary=el("summary","ws-pricing-summary");
        const sLabel=el("div");sLabel.append(el("strong","","Domestic package pricing & publishing"),el("small","","5 starter packages · Excel calculator · Word/PDF flyers · WhatsApp draft"));summary.append(sLabel,el("span","ws-pricing-badge","Private pricing"));
        panel.append(summary);host.append(panel);
        const body=el("div","ws-pricing-body");panel.append(body);
        const note=el("p","ws-pricing-note","Sample B2B costs only. Confirm supplier rates, taxes, availability and cover photos before publishing. Your edited costs and overrides are stored in this browser/account/environment only; export a backup to Excel. Only customer price and public package content go to the public catalogue sheet.");
        body.append(note);
        let sharedVersions={};
        if(options.onLoadPricing&&options.onSavePricing){
            const shared=el("div","ws-row ws-pricing-actions");
            shared.append(button("Load shared pricing",()=>runAsync(async()=>{
                if(!await options.onConfirm("Load saved private pricing from the selected environment? This replaces local pricing drafts where saved records exist.",{title:"Load shared pricing?",label:"Load"}))return;
                const records=await options.onLoadPricing();sharedVersions={};
                for(const r of records){if(drafts[r.id]){drafts[r.id]={...drafts[r.id],...r.data};sharedVersions[r.id]=r.version;}}
                persist();invalidateDraft();draw();message.textContent=records.length?"Shared pricing loaded.":"No shared drafts yet. Your local drafts are unchanged.";
            })),button("Save pricing to Google Sheets",()=>runAsync(async()=>{
                for(const d of Object.values(drafts))calculate(d);
                if(!await options.onConfirm("Save all five private pricing drafts to "+options.env+" Google Sheets? No public prices will change.",{title:"Save shared pricing?",label:"Save",tone:"green"}))return;
                const r=await options.onSavePricing(drafts,sharedVersions);
                for(const x of r.records||[])sharedVersions[x.id]=x.version;
                message.textContent="Private pricing saved centrally.";
            }),"ws-main"));
            body.append(shared,el("p","ws-hint","Local drafts remain available. Choose Load shared pricing before overwriting existing server records. Only authorised admins can access shared supplier costs."));
        }
        const head=el("div","ws-pricing-head"),picker=el("select","ws-select");
        picker.setAttribute("aria-label","Choose sample package");templates.forEach(t=>{const o=el("option","",t.name+" · "+duration(t));o.value=t.id;picker.append(o);});
        head.append(picker,button("Export all 5 to Excel (.xlsx)",()=>run(()=>save(workbook(drafts),"RanSan_Domestic_Pricing.xlsx")),"ws-main"));body.append(head);
        const form=el("div","ws-pricing-form"),result=el("div","ws-pricing-result"),message=el("p","ws-pricing-feedback"),preview=el("div","ws-pricing-preview");message.setAttribute("role","status");body.append(preview,form,result,message);
        const actions=el("div","ws-row ws-pricing-actions");
        actions.append(
            button("Review / publish package",()=>runAsync(async()=>{
                const d=drafts[selected.id],c=calculate(d);
                if(c.price<c.net)throw Error("Price is below net cost. Review the override before publishing.");
                if(!safeImage(d.image))throw Error("Enter a valid destination cover photo URL before publishing.");
                await options.onReview(selected,packageFields(selected,d));
            }),"ws-main"),
            button("Print / Save 2-page PDF",()=>run(()=>{
                const content=flyerHtml(selected,drafts[selected.id]);
                const tab=root.open("","_blank");
                if(!tab)throw Error("Allow pop-ups for this site, then try again.");
                tab.document.open();tab.document.write(content);tab.document.close();
            })),
            button("Download Word flyer (.docx)",async()=>runAsync(async()=>{
                const d={...drafts[selected.id]},t=selected,image=safeImage(d.image);if(!image)throw Error("Add a destination cover photo URL first.");
                const photo=await photoJpeg(image).catch(()=>{throw Error("The image host does not permit Word export. Use a same-origin/CORS-enabled JPG/PNG or Print / Save PDF.");});
                save(wordDocument(t,d,photo),"RanSan_"+t.id+"_Flyer.docx");
            })),
            button("Reset selected sample",async()=>{if(await options.onConfirm("Reset this private pricing draft to the supplied sample?",{title:"Reset pricing draft?",label:"Reset"})){drafts[selected.id]=defaultDraft(selected,seeds);invalidateDraft();persist();draw();}},"ws-secondary")
        );
        body.append(actions);
        const foot=el("p","ws-hint","New package drafts start hidden. In the package editor, review the itinerary, cover photo and price, select Status = Active, then Save to "+options.env+". Existing matching names can be updated after confirmation. The Word export needs an image host that permits browser access.");
        body.append(foot);
        const whatsapp=el("div","ws-pricing-share"),textArea=el("textarea","ws-whatsapp-draft");
        textArea.rows=16;textArea.setAttribute("aria-label","WhatsApp broadcast draft");textArea.readOnly=true;
        const shareActions=el("div","ws-row");
        const shareFeedback=el("p","ws-pricing-feedback");shareFeedback.setAttribute("role","status");
        let sending=false, requestId="";
        const freshId=()=>root.crypto?.randomUUID?.()||("wa-"+Date.now()+"-"+Math.random().toString(36).slice(2)+"-"+Math.random().toString(36).slice(2));
        function generate(){textArea.value=marketingText(drafts,options.formatOffer);requestId=freshId();shareFeedback.textContent="Draft ready. Verify prices and recipient consent before sharing.";syncSend();}
        shareActions.append(button("Generate 5-offer WhatsApp draft",()=>run(generate),"ws-main"),button("Copy draft",()=>runAsync(async()=>{
            if(!textArea.value)generate();
            if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(textArea.value);
            else {textArea.select();if(!document.execCommand("copy"))throw Error("Select and copy the draft manually.");}
            shareFeedback.textContent="Draft copied.";
        })),button("Open WhatsApp draft",()=>run(()=>{if(!textArea.value)generate();root.open("https://wa.me/?text="+encodeURIComponent(textArea.value),"_blank","noopener");})));
        const publicLink=el("a","ws-secondary","Open LIVE Holiday Desk");publicLink.href=SITE;publicLink.target="_blank";publicLink.rel="noopener noreferrer";shareActions.append(publicLink);
        whatsapp.append(el("h3","","WhatsApp campaign"),el("p","ws-hint","Create a formatted five-offer draft. Review the current published prices before sharing."),shareActions,textArea);
        const sendPanel=el("div","ws-wa-send"),sendHeading=el("div","ws-row between");
        sendHeading.append(el("strong","","📲 Send using existing WhatsApp API"),el("span","ws-pricing-badge",options.env==="TEST"?"TEST · simulation":"LIVE · manual send"));
        const numberLabel=el("label","ws-field");numberLabel.append(el("span","","Recipient WhatsApp numbers (maximum 5)"));
        const recipients=el("textarea","ws-wa-recipients");recipients.rows=3;recipients.placeholder="One number per line (e.g. +91XXXXXXXXXX)";numberLabel.append(recipients);
        const consent=el("label","ws-wa-consent"),check=el("input");check.type="checkbox";
        consent.append(check,el("span","","I verified the offer prices and all entered recipients have opted in to promotional WhatsApp messages."));
        const results=el("div","ws-wa-results");results.setAttribute("aria-live","polite");
        const sendBtn=button(options.env==="TEST"?"Simulate send (TEST)":"Send via WhatsApp API",async()=>{
            if(sending||!textArea.value||!check.checked)return;
            let numbers;try{numbers=offerRecipients(recipients.value);}catch(error){shareFeedback.textContent=error.message;return;}
            sending=true;syncSend();
            const messageToSend=textArea.value, id=requestId;
            try{
                const confirmed=await options.onConfirm((options.env==="TEST"?"Simulate this request; no WhatsApp messages will be sent.":"Send the displayed five-offer message to these opted-in recipients?")+"\n\n"+numbers.map(n=>"+"+n).join("\n")+"\n\n"+(options.env==="LIVE"?"This action sends real messages. Confirm the displayed draft and verified prices.":"No external provider is contacted."),{title:options.env==="TEST"?"Simulate WhatsApp request?":"Send WhatsApp offers?",label:options.env==="TEST"?"Simulate":"Send now",tone:"green"});
                if(!confirmed)return;
                results.replaceChildren();
                const response=await options.onSend({recipients:numbers.map(n=>"+"+n),message:messageToSend,requestId:id,confirmed:true,optIn:true});
                if(response.pending){shareFeedback.textContent="This request is already being processed. Check the provider before retrying.";return;}
                const rows=response.results||[];
                for(const item of rows){
                    const row=el("div","ws-wa-result");row.dataset.state=item.status;
                    row.append(el("strong","","+"+item.number+" · "+item.status),el("small","",item.detail));results.append(row);
                }
                shareFeedback.textContent=response.dryRun?"TEST completed — no messages were sent.":"Request processed. Provider acceptance does not confirm delivery. Check unclear results before retrying.";
                check.checked=false;
                // A new intentional campaign must be generated after the completed request.
                requestId="";
            }catch(error){shareFeedback.textContent=error.message+" Check provider status before retrying an uncertain LIVE request.";}
            finally{sending=false;syncSend();}
        },"ws-main ws-wa-send-button");
        sendPanel.append(sendHeading,el("p","ws-hint",options.env==="TEST"?"TEST mode validates the workflow but never calls WhatsApp.":"Uses api_url, instance_id and access_token from LIVE Setup. No customer list is accessed."),numberLabel,consent,sendBtn,shareFeedback,results);
        whatsapp.append(sendPanel);body.append(whatsapp);
        function syncSend(){
            let valid=false;try{valid=offerRecipients(recipients.value).length>0;}catch(_){}
            sendBtn.disabled=sending||!requestId||!textArea.value||!check.checked||!valid;
        }
        recipients.addEventListener("input",syncSend);check.addEventListener("change",syncSend);syncSend();
        function invalidateDraft(){textArea.value="";requestId="";check.checked=false;results.replaceChildren();shareFeedback.textContent="Pricing changed. Generate a fresh draft.";syncSend();}
        function persist(){try{localStorage.setItem(storageKey,JSON.stringify(drafts));}catch(_){}}
        function report(e){message.textContent=e.message||String(e);message.dataset.state="error";}
        function run(fn){message.textContent="";message.dataset.state="";try{fn();}catch(e){report(e);}}
        async function runAsync(fn){message.textContent="Preparing file…";message.dataset.state="";try{await fn();if(message.textContent==="Preparing file…")message.textContent="Ready.";}catch(e){report(e);}}
        function refresh(){
            result.replaceChildren();
            try{
                const c=calculate(drafts[selected.id]);
                for(const [title,value,tone] of [["Total B2B net",money(c.net),"blue"],["Target profit",money(c.target),"violet"],["Rounded suggestion",money(c.rounded),"amber"],["Final customer price",money(c.price),"green"],["Actual profit",money(c.profit),"teal"],["Actual markup",c.actualMarkup.toFixed(2)+"%","rose"]]){
                    const card=el("div","ws-pricing-kpi");card.dataset.tone=tone;card.append(el("small","",title),el("strong","",value));result.append(card);
                }
                message.dataset.state=c.price<c.net?"error":c.actualMarkup+0.00001<Number(drafts[selected.id].markup)?"warn":"";
                message.textContent=c.price<c.net?"Warning: price below net cost.":c.actualMarkup+0.00001<Number(drafts[selected.id].markup)?"Rounded/override price is below the target markup. Review before publishing.":"Price basis: "+basis(selected)+". Nearest 499/999 ending; manual override (if nonzero) takes priority.";
            }catch(e){report(e);}
        }
        function draw(){
            form.replaceChildren();preview.replaceChildren();
            const d=drafts[selected.id],t=selected;
            preview.append(el("strong","",t.name),el("span","",duration(t)+" · "+basis(t)+" · "+t.route));
            const existing=options.records.find(r=>r.fields.Package_Name===t.name);
            preview.append(el("span","ws-pricing-badge",existing?"Catalogue: "+existing.fields.Status+" · "+money(Number(existing.fields.Amount)||0):"Not yet in catalogue"));
            for(const [key,label,step] of [["hotel","B2B hotel cost (₹)","1"],["cab","Private cab + toll/parking (₹)","1"],["addons","Meals / houseboat / add-ons (₹)","1"],["markup","Target markup on cost (%)","0.1"],["override","Manual selling price (₹; 0 = auto)","1"],["image","Destination cover image URL",""]]){
                const field=el("label","ws-field"+(key==="image"?" ws-pricing-image":""));
                field.append(el("span","",label));
                const inp=el("input");inp.type=key==="image"?"text":"number";inp.value=String(d[key]);if(key==="image")inp.placeholder="https://…/destination.jpg";
                else{inp.min="0";inp.step=step;}
                inp.addEventListener("input",()=>{d[key]=key==="image"?inp.value:inp.value===""?"":Number(inp.value);persist();if(key!=="image")invalidateDraft();refresh();});
                field.append(inp);form.append(field);
                if(key==="image"){
                    const sample=coverSamples[t.id],photoBox=el("div","ws-cover-help"),photo=el("img","ws-cover-image"),copy=el("div","ws-cover-copy");
                    photo.alt=t.city+" cover preview";photo.hidden=true;photo.loading="lazy";
                    const photoStatus=el("p","ws-hint","Paste your own direct HTTPS image URL or reuse an approved image from your catalogue.");
                    function showPhoto(url,status){const safe=safeImage(url);photo.hidden=!safe;if(safe){photo.src=safe;photoStatus.textContent=status;}else{photo.removeAttribute("src");photoStatus.textContent="Enter a valid HTTPS image URL.";}}
                    photo.addEventListener("error",()=>{photo.hidden=true;photoStatus.textContent="Image could not be loaded. Check its URL or upload a licensed image to your own web server.";});
                    const source=el("a","ws-secondary","Open sample photo & licence");source.href=sample.source;source.target="_blank";source.rel="noopener noreferrer";
                    const sampleURL=el("input","ws-cover-url");sampleURL.readOnly=true;sampleURL.value=sample.image;sampleURL.addEventListener("click",()=>sampleURL.select());sampleURL.setAttribute("aria-label",t.city+" sample image URL");
                    const controls=el("div","ws-row");
                    controls.append(button("Preview sample",()=>showPhoto(sample.image,"Example only: "+sample.credit+". Not saved to your package.")),source);
                    const reuse=options.records.find(r=>String(r.fields.City||"").trim().toLowerCase()===t.city.toLowerCase()&&safeImage(r.fields.Image));
                    if(reuse)controls.append(button("Reuse catalogue cover",()=>{inp.value=safeImage(reuse.fields.Image);d.image=inp.value;persist();showPhoto(inp.value,"Existing catalogue image selected. Verify that the destination and usage rights are correct.");}));
                    copy.append(el("strong","","🖼️ Destination cover photo"),el("p","ws-hint","Sample direct image URL (click to select/copy). "+sample.credit+". Open the source for full licence terms. Use your own or licensed photo, upload it to your server, and paste its public HTTPS URL above. For reused sample photos, follow the source licence (credit, licence link, note modifications/cropping, and share-alike if required)."),sampleURL,controls,photoStatus);
                    photoBox.append(photo,copy);form.append(photoBox);
                    inp.addEventListener("change",()=>showPhoto(inp.value,"Current cover preview (not yet published)."));
                    if(d.image)showPhoto(d.image,"Current cover preview (not yet published).");
                }
            }
            refresh();
        }
        picker.value=selected.id;picker.addEventListener("change",()=>{selected=templates.find(t=>t.id===picker.value)||templates[0];draw();});draw();
    }
    root.RanSanPackageTools={mount,zip,templates,defaultDraft,calculate,packageFields,workbook,marketingText,offerRecipients,flyerHtml,wordDocument};
})(typeof window!=="undefined"?window:globalThis);
