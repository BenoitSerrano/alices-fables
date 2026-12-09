const FORMAT_EUROS = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

function formaterPrix(centimes: number) {
    return FORMAT_EUROS.format(centimes / 100);
}

export { formaterPrix };
