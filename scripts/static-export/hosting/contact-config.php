<?php
// Contact form settings. This file is blocked from direct web access by .htaccess.
// 'to': the address that should receive contact messages (leave '' to only save them).
// Messages are always saved first, to a private folder next to public_html
// (pklschedule-contact-messages/messages.jsonl), or to contact-data/ if that is not allowed.
return [
    'to' => '',
    'from' => 'noreply@pklschedule.org',
    'storage_dir' => '',
];
