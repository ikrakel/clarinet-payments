;; title: multi-transfer
;; version: 1.0.0
;; summary: Batch STX transfers to multiple recipients
;; description: A contract that receives a list of addresses and amounts and transfers STX to each recipient in a single transaction.

;; constants
(define-constant ERR_EMPTY_LIST (err u100))
(define-constant ERR_TRANSFER_FAILED (err u101))

;; public functions

;; Transfer STX to multiple recipients
;; @param recipients: list of tuples containing recipient address and amount
(define-public (transfer-many (recipients (list 200 { to: principal, amount: uint })))
  (begin
    (asserts! (> (len recipients) u0) ERR_EMPTY_LIST)
    (fold transfer-iter recipients (ok true))
  )
)

;; private functions

;; Iterator function for fold - transfers STX to a single recipient
(define-private (transfer-iter
  (recipient { to: principal, amount: uint })
  (prev-result (response bool uint)))
  (match prev-result
    success (stx-transfer? (get amount recipient) tx-sender (get to recipient))
    error (err error)
  )
)

