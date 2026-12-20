<!DOCTYPE html>
<html>
<head>
<!--
  FILE    : mlq-create/index.php
  SAVE IN : mlq-create/
  VERSION : 2.0.0 · 2026-11-29   
  CHANGES : 2.0.0 · คัดลอกมาจาก project เดิม DIY Craft IoT & Microbit     (รอการปรับปรุง UI และ อื่น ให้เป็น file Course /Mission ของ RainbowOrcaKids 
-->
    <title>DIY Craft IoT & Microbit: สร้างสรรค์และเรียนรู้ การสร้างรายได้ Digital Asset</title>
    <meta name="description" content="เรียนรู้การสร้างสรรค์งานฝีมือ Crafts สุดเจ๋ง ผสานเทคโนโลยี IoT ด้วย Microbit พัฒนาทักษะ coding และสร้างรายได้จากผลงานดิจิทัลของคุณเอง">
    <meta name="keywords" content="DIY, Craft, IoT, Microbit, Coding, เด็ก, พัฒนาการเด็ก, สร้างรายได้, Digital Asset, Portfolio,ของเล่นพัฒนาการเล่น">

    <meta charset="UTF-8" />
    <link rel="stylesheet" type="text/css" href="./_site/css/style.css?v=6701121750" />
    <link rel="stylesheet" type="text/css" href="./_site/css/grids.css?v=6701121750" />
    <!-- ICON -->
    <script src="https://kit.fontawesome.com/80edbb250a.js" crossorigin="anonymous"></script>
    <script type="text/javascript" src="./_site/js/jquery-2.1.1.min.js"></script>
	
    <script type="text/javascript" src="./_site/js/rainboworcakids.js?D=691130_1418"></script>
    <script type="text/javascript" src="./_site/js/menu.js?D=691215_1159"></script>

    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
    <script src="../hub/config/supabase-config-mlq.js"></script>
    <script src="../hub/config/session-config.js"></script>

    <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
    <meta http-equiv="Pragma" content="no-cache" />
    <meta http-equiv="Expires" content="0" />

    <style>
        /* Set body height to have scroll bar */
        body {
            height: 100%;
            overflow-y: auto; 
            margin: 0;
            padding: 0;
        }

        /* Set container width to 100% of the viewport */
        #container {
            width: 100%;
        }

        /* Set game-container, html-content, and ContentFromFile to have no scroll bars and 100% width */
		#game-container,
		#html-content,
		#ContentFromFile {
			overflow: hidden; /* Hide any overflow content */
			width: 100%; /* Set width to 100% */
			height: 100%; /* Set height to 100% */
			/* margin: 0;  Remove any margins */
			margin-top: 3px;
			margin-bottom: -3px;
			padding: 0; /* Remove any padding */
		}


        /* Adjust the height of the body to fit the viewport */
        html,
        body {
            height: 100%;
        }
		
		iframe {   overflow: hidden !important; }

    </style>

<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-L0XX6D65YX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-L0XX6D65YX');
</script>
		
</head>

<body>
    <!-- เมนูหลักจาก menu.js -->
    <div id="menu-container"></div>
	
    <!-- "info-area"  == "video-area" + "container"   --> 
	<div id = "info-area" class="info-area" >
		<div id="msg_alert"> </div>
		
		<div id="video-area" class="video-area"> 
			<div id="intro" class="asideRWD yellowLightRWD col-50 col-s-75 col-ss-75" style="margin-top: -3px;" >
			    <div id="title_v1" class="txt-content" >Introduction</div>

			     <iframe id="video_frame" class="video_frame" src="" allowfullscreen="true" webkitallowfullscreen="true" mozallowfullscreen="true" autoplay="false"></iframe>
			</div>

			<button class="dropbtn" style="position:absolute;margin-top:248px;margin-left:-35px;padding:5px;" onclick="hideVideo()" >
				 <i class="fas fa-globe fa-spin" style="font-size:12px;color:yellow;"></i> 
				 <div  > Close Video </div>
			</button>		
			
			<div id="video2" class="asideRWD yellowLightRWD col-50 col-s-75 col-ss-75" style="display: none; margin-top: -3px;">
				
				<div id="title_v2" class="txt-content">Coding guide</div>
				<iframe id="video_frame2" class="video_frame" src="" allowfullscreen="true" webkitallowfullscreen="true" mozallowfullscreen="true" autoplay="false"></iframe>
			</div>
			
		</div>  <!-- video-area  -->
		
		<div id="container">
			<div id="viewing-area" allowfullscreen="true" webkitallowfullscreen="true" mozallowfullscreen="true">
            
				<div id="game-container">
					<video id="GameAudio1" class="not-visible" controls></video>
					<video id="GameAudio2" class="not-visible" controls></video>
					<video id="GameAudioBackgound" class="not-visible" controls></video>
				</div>
			
				<section id="html-content" >
					<div id="title" class="rowRWD greenRWD" style="margin-top: -5px; margin-bottom: 2px; padding-top: 8px; padding-bottom: 5px;">Title</div>
				
					<iframe id="ContentFromFile" style="height:350px" src=""  allowpaymentrequest scrolling="no" frameborder="0" allow="usb; fullscreen;accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" sandbox="allow-forms allow-scripts allow-pointer-lock allow-same-origin allow-top-navigation allow-presentation  allow-modals allow-downloads"></iframe>
				</section>	
				
				<section>
					<div id="note" class="description rowRWD blueRWD" style="margin-top: 2px; margin-bottom: -9px; padding-top: 5px; padding-bottom: 5px;">Note</div>
					<div id="game-list" class="rowRWD blueLightRWD"></div>
					<div id="Ads" class="rowRWD"><h2>สินค้าที่เกี่ยวข้อง</h2></div>
					<div id="adds-list" class="rowRWD"></div>
				</section>
				
			</div> <!-- "viewing-area"  -->
		</div>     <!-- "container"  -->
	</div>         <!-- "info-area"    ("video-area" _ "container")   -->


    <script>
        function adjustIframeHeight(iframe) {
		    // *ตรวจสอบว่า iframe มีหรือไม่มี contentDocument
			if (iframe.contentDocument) {
				// *กำหนดความสูงของ iframe เท่ากับความสูงของเนื้อหาภายในรวมกับ 30px
				iframe.style.height = iframe.contentDocument.body.scrollHeight + 10 + "px";
			} else {
				// *หากเกิดข้อผิดพลาด กำหนดความสูงของ iframe เป็น 1700px
				iframe.style.height = "1700px";					
			}
		    iframe.style.overflow="hidden"; 
        }

        // *Attach event listener to adjust height on iframe load
        var iframe = document.getElementById("ContentFromFile");
        iframe.addEventListener("load", function () {
              adjustIframeHeight(this);
        });
		
		window.addEventListener('message', function(event) {
			// *Check if message is from the iframe
			if (event.source === iframe.contentWindow) {  
			  // * do nothing  
			}
	    
		});
	
    </script>
	
<!-- ==============================================================
     Child Session Guard · mlq-create/index.php
     Version: 1.0.0 · 2026-10-14
     --------------------------------------------------------------
     - ใช้ ChildSession จาก ../hub/config/session-config.js
     - ต้องมี session จึงเข้าได้ (ไม่มี/หมดอายุ → ../kids_pass.html)
     - มี warn badge ใต้ชื่อเด็ก (จาก ChildSession.attachWarnBadge)
     - หมดเวลา → alert + กลับ kids_pass
=================================================================-->
<!-- ==============================================================
     Child Session Guard · mlq-create/index.php
     Version: 1.1.0 · 2026-12-01
     --------------------------------------------------------------
     - ใช้ ChildSession จาก ../hub/config/session-config.js
     - ต้องมี session จึงเข้าได้ (ไม่มี/หมดอายุ → ../kids_pass.html)
     - มี warn badge ใต้ชื่อเด็ก (จาก ChildSession.attachWarnBadge)
     - ปุ่ม "ออก" ทำงานเหมือน index.html (childLogout)
=================================================================-->
<script>
(function () {
  'use strict';

  /* 0) ต้องมี ChildSession */
  if (!window.ChildSession) {
    console.error('[mlq-create/index.php] ไม่พบ ChildSession · ตรวจ ../hub/config/session-config.js');
    window.location.replace('../kids_pass.html');
    return;
  }

  /* 1) guard: ต้องมี session + ยังไม่หมดอายุ */
  const session = ChildSession.guard({
    kidsPassUrl: '../kids_pass.html',
    homeUrl:     '../index.html'
  });
  if (!session) return;   // ← กำลัง redirect

  /* 2) หมดเวลา → alert + กลับ kids_pass */
  ChildSession.autoRedirectOnTimeout(
    '../kids_pass.html',
    'หมดเวลาการใช้งาน กรุณาเข้าสู่ระบบใหม่'
  );

  /* 3) childLogout — ตัวเดียวกับ index.html
        - ถ้ามี ChildSession.logout → ใช้เลย
        - ถ้าไม่มี → fallback: ลบ session + reload                     */
  window.childLogout = function () {
    if (window.ChildSession && typeof ChildSession.logout === 'function') {
      ChildSession.logout();
      return;
    }
    if (!confirm('ออกจาก Kids Pass?')) return;
    try { sessionStorage.removeItem('roc_child_session'); } catch (e) {}
    location.reload();
  };

  /* alias เผื่อโค้ดเก่าเรียก window.logout() */
  window.logout = window.childLogout;

  /* 4) แปะ badge ชื่อเด็ก + ปุ่ม "ออก" + warn slot (มุมขวาบน) */
  ChildSession.ready(function () {
    if (document.getElementById('roc-child-badge')) return;

    const wrap = document.createElement('div');
    wrap.id = 'roc-child-badge';
    wrap.style.cssText =
      'position:fixed;top:8px;right:8px;z-index:9999;' +
      'display:flex;flex-direction:column;gap:2px;align-items:flex-end;' +
      'font:600 13px/1.4 "IBM Plex Sans Thai",sans-serif;color:#4A4038';

    // pill หลัก
    const pill = document.createElement('div');
    pill.style.cssText =
      'background:#fff;border:1px solid #E9DFD0;border-radius:14px;' +
      'padding:6px 12px;box-shadow:0 6px 20px -12px rgba(0,0,0,.25);' +
      'white-space:nowrap;display:flex;align-items:center;gap:6px';

    // ชื่อเด็ก (textContent ปลอดภัยจาก HTML injection)
    const nameSpan = document.createElement('span');
    nameSpan.textContent =
      (session.avatar_url || '🐳') + ' ' + (session.nickname || 'เพื่อน');
    pill.appendChild(nameSpan);

    // ปุ่ม "ออก"  ← ใช้ addEventListener แทน onclick="" (ปลอดภัยกว่า)
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'logout';
    btn.textContent = 'ออก';
    btn.style.cssText =
      'margin-left:6px;padding:2px 10px;border-radius:10px;' +
      'border:1px solid #E9DFD0;background:#FFEFD6;color:#7A5A2E;' +
      'font:600 12px "IBM Plex Sans Thai",sans-serif;cursor:pointer';
    btn.addEventListener('click', window.childLogout);
    pill.appendChild(btn);

    wrap.appendChild(pill);

    // slot สำหรับ warn badge (ChildSession เติมข้อความลงในนี้)
    const slot = document.createElement('span');
    slot.id = 'roc-warn-slot';
    wrap.appendChild(slot);

    document.body.appendChild(wrap);

    ChildSession.attachWarnBadge(slot);
  });
})();
</script>

</body>
</html>
