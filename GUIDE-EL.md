# DevPulse — οδηγός παρουσίασης και testing
## Τι είναι
Εφαρμογή παρακολούθησης APIs και ιστοσελίδων. Ο χρήστης προσθέτει δημόσιο HTTPS endpoint, πατάει Check και βλέπει HTTP status, χρόνο απόκρισης, ιστορικό και ποσοστό επιτυχίας των καταγεγραμμένων ελέγχων (όχι συνεχή uptime).

## Πώς λειτουργεί
1. Το React δημιουργεί τα components του dashboard και διαχειρίζεται την κατάσταση (state). Το TypeScript ελέγχει τύπους όπως Monitor/Check.
2. Το frontend εκτελεί HTTP requests με fetch στο REST API του Express.
3. Το Node.js εκτελεί τον server και το HTTPS HEAD request στο δημόσιο endpoint. Το DNS ελέγχεται ώστε να μην επιτρέπονται ιδιωτικές διευθύνσεις. Το IP καρφιτσώνεται στο αίτημα και οι ανακατευθύνσεις δεν ακολουθούνται.
4. PostgreSQL αποθηκεύει χρήστες, sessions, monitors και ελέγχους. Τα foreign keys ορίζουν σχέσεις· το SQL είναι παραμετροποιημένο.
5. Authentication: scrypt για passwords, τυχαίο bearer token με λήξη οκτώ ωρών, SHA-256 token hash στη βάση. Δεν χρησιμοποιείται JWT. Κάθε query επαληθεύει τον ιδιοκτήτη των δεδομένων.
6. Το CI (GitHub Actions) εκτελεί tests και build σε push/PR.
7. Το demo είναι ξεχωριστό build: τα δεδομένα/έλεγχοι είναι προσομοιωμένα και αποθηκεύονται στο browser. Δεν καλεί πραγματικό backend.

## Testing από iPad
Άνοιξε το demo, πρόσθεσε monitor με π.χ. https://example.com, πάτησε Check, δες το ιστορικό, δοκίμασε φίλτρα και αναζήτηση, διέγραψε το monitor και ανανέωσε τη σελίδα. Το Reset demo επαναφέρει τα δείγματα. Στο πλήρες cloud deployment, κάνε δύο λογαριασμούς και επιβεβαίωσε ότι δεν βλέπουν τα monitors του άλλου. Έλεγξε λάθος password, μη αποδεκτό URL και διαγραφή. Η πραγματική μέτρηση λειτουργεί αφού συνδεθεί PostgreSQL και υπάρχει πρόσβαση δικτύου.

## Τι θα πεις σε συνέντευξη
«Δούλεψα σε ένα AI-assisted full-stack MVP. Η αρχιτεκτονική διαχωρίζει το UI από το REST API και την αποθήκευση. Το authentication είναι με opaque bearer sessions, όχι JWT. Έλεγξα την πρόσβαση ανά χρήστη, τη δημιουργία/διαγραφή monitors και το ιστορικό. Στο demo τα δεδομένα είναι simulated, ενώ στο backend υπάρχει υλοποίηση πραγματικού HTTPS probe. Επόμενο βήμα είναι ο scheduler και τα alerts.» Μην ισχυριστείς ότι πραγματοποίησες κάποιον έλεγχο αν δεν τον έχεις κάνει ακόμη.

## LinkedIn — Ελληνικά (προσάρμοσε αφού δοκιμάσεις)
Νέο portfolio project: DevPulse — API & Website Monitoring Platform.

Ως απόφοιτη Computer Science, εξερευνώ πιο σύνθετες full-stack εφαρμογές πέρα από το web design. Στο DevPulse χρησιμοποιώ React, TypeScript, Node.js, Express και PostgreSQL, με REST API, authentication, διαχείριση endpoints και automated tests.

Το MVP δημιουργήθηκε με υποστήριξη AI και στόχος μου είναι να εξελίξω την αρχιτεκτονική, να δοκιμάσω τον κώδικα και να προσθέσω νέες λειτουργίες. Το διαθέσιμο UI demo χρησιμοποιεί προσομοιωμένα δεδομένα· το real monitoring απαιτεί deployment του backend και της βάσης.

GitHub: [πρόσθεσε το δικό σου URL]
Demo: [πρόσθεσε δημόσιο demo URL, αν έχεις ενεργοποιήσει δημόσια πρόσβαση]

#FullStackDevelopment #React #TypeScript #NodeJS #PostgreSQL #SoftwareDevelopment

## LinkedIn — English
New portfolio project: DevPulse — API & Website Monitoring Platform.

As a Computer Science graduate, I'm exploring full-stack applications beyond web design. DevPulse combines React, TypeScript, Node.js, Express and PostgreSQL, with a REST API, authentication, endpoint management and automated tests.

This AI-assisted MVP is a starting point for hands-on testing, architecture improvements and further development. The UI demo uses simulated data; real monitoring requires the deployed backend and database.

GitHub: [add your repository URL]
Demo: [add publicly accessible demo URL if enabled]

#FullStackDevelopment #React #TypeScript #NodeJS #PostgreSQL #SoftwareDevelopment
