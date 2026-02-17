const createBusinessBachMapper = (users) => users
  .filter((user) => user.role !== 'error')
  .map((user) => ({
    person_type: +user.personType,
    document_type: '31',
    nit: user.nit,
    verification_digit: user.verificationDigit,
    first_name: user.issuerName,
    second_name: user.secondIssuerName,
    surname: user.issuerLastName,
    second_surname: user.issuerSecondLastName,
    business_name: user.businessName,
    trade_name: user.tradeName,
    address: user.address,
    department: null,
    municipality: null,
    zip_code: null,
    rut_name: null,
    ciiu_code: null,
    commercial_registration: null,
  }));

module.exports = {
  createBusinessBachMapper,
};

