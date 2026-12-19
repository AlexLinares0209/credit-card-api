class BankAccount {
    private balance: number
    readonly accountNumber: string

    constructor(balance: number, accountNumber: string) {
        // completa aquí
        this.balance = balance
        this.accountNumber = accountNumber
    }

    deposit(account: number) {
        // completa aquí
        this.balance = this.balance + account
    }

    getBalance() {
        // completa aquí
        return this.balance
    }
}

let account_one = new BankAccount(100, "123456789")
console.log(account_one)
account_one.deposit(200)
console.log(account_one.getBalance())
