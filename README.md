# Contact Book

A Contact Book Management System that runs in the browser. It lets a user add, view, edit, delete, search and organise contacts. All contacts are saved in the browser with LocalStorage, so they remain after a refresh.

This is a JavaScript capstone project by **VIBEESHWAR R (25BCS160)**, guided by **Mr. Moses**, academic year 2026–2027.

![Dashboard and contact cards](assets/screenshots/04-dashboard-and-contacts.png)

## Features

- Add a contact with name, mobile number, email, address and category
- View all contacts as cards, sorted by name
- View the full details of one contact
- Edit and delete contacts, with a confirmation before deleting
- Search by name, phone number or email while typing
- Filter by Family, Friends, Work or Others
- Mark favourites and view them separately
- Dashboard with total, favourite and category-wise counts
- Form validation with clear error messages, including duplicate mobile numbers
- Works on desktop, tablet and mobile screen sizes

## Technologies used

| Technology | Use |
|---|---|
| HTML5 | Page structure, form and dialogs |
| CSS3 | Colours, layout and responsive design |
| JavaScript (ES6) | Contact operations, search, filters and validation |
| LocalStorage | Saving contacts in the browser |

No framework, library or build tool is needed.

## Folder structure

```
contact-book/
├── index.html            Page structure
├── css/
│   └── style.css         Styles and responsive layout
├── js/
│   ├── storage.js        Reads and writes LocalStorage
│   ├── validation.js     Checks the form values
│   └── script.js         Main logic and page updates
├── assets/
│   ├── favicon.svg       Browser tab icon
│   └── screenshots/      Pictures of the application
├── README.md
└── .gitignore
```

## Installation

There is nothing to install except a modern web browser.

1. On the GitHub page of this project, select **Code**, then **Download ZIP**.
2. Extract the ZIP file.

## How to run

Open `index.html` in Chrome, Edge or Firefox.

In Visual Studio Code, you can also right-click `index.html` and select **Open with Live Server**, if that extension is installed.

Contacts are saved separately for each browser and each address. Contacts added by opening the file will not appear on the deployed website.

## Screenshots

| Add contact | Validation |
|---|---|
| ![Add contact form](assets/screenshots/02-add-contact-form.png) | ![Validation messages](assets/screenshots/03-validation-errors.png) |

| Contact details | Delete confirmation |
|---|---|
| ![Contact details](assets/screenshots/09-contact-details.png) | ![Delete confirmation](assets/screenshots/12-delete-confirmation.png) |

| Search | Mobile view |
|---|---|
| ![Search results](assets/screenshots/06-search.png) | <img src="assets/screenshots/14-mobile-view.png" alt="Mobile view" width="260"> |

The people, phone numbers and email addresses in the screenshots are sample data.

## Limitations

- Contacts stay in one browser on one device.
- There is no login, so anyone who uses the same browser can see the contacts.
- Clearing the browser's site data removes the contacts.

## Future enhancements

- Database integration and user login
- Cloud backup and synchronisation between devices
- Import and export of contacts
- Contact photos, groups and birthday reminders
